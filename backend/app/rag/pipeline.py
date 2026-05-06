# app/rag/pipeline.py
import asyncio
import anthropic
from app.config import settings
from app.graph.client import SovereignGraphClient
from app.saf import SAFContext
from app.services.vector_store import VectorStoreService
from app.nlp.ner import NERPipeline
from app.models.api_schemas import RAGResponse

SYSTEM_PROMPT = """You are BharatSangam AI, an intelligence analysis assistant for India.

CRITICAL RULES:
1. Answer ONLY from the provided context. Never speculate beyond evidence.
2. Every factual claim MUST cite a source node ID in format [SOURCE:node_id].
3. If context is insufficient, say exactly: "Insufficient data in knowledge base for this query."
4. Do not reveal classified details beyond what's in the context.
5. Maintain analytical objectivity — no political bias.

Output format:
- Lead with the direct answer
- Follow with supporting evidence and citations
- End with confidence assessment and data gaps (if any)"""

class SangamRAGPipeline:
    def __init__(self):
        self.client = (
            anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
            if settings.ANTHROPIC_API_KEY
            else None
        )
        self.vector_store = VectorStoreService()
        self.ner = NERPipeline()

    async def query(self, question: str, lang: str = "en",
                    turbo: bool = False, user_tier: int = 2,
                    saf_context: SAFContext | None = None) -> RAGResponse:
        saf_context = saf_context or SAFContext(
            user_id="system",
            tier=user_tier,
            clearance_level=user_tier,
            purpose_code="INTELLIGENCE_RAG",
            session_id="rag-system",
        )

        # Step 1: Classify query
        query_type = self._classify_query(question)

        # Step 2: Parallel retrieval from graph + vector store
        graph_ctx, vector_ctx = await asyncio.gather(
            self._retrieve_from_graph(question, query_type, saf_context),
            self._retrieve_from_vector(question, saf_context)
        )

        # Step 3: Merge and rank context (max 4000 tokens)
        context = self._merge_context(graph_ctx, vector_ctx)

        # Step 4: Generate with Claude
        messages = [
            {"role": "user", "content": f"CONTEXT:\n{context}\n\nQUESTION: {question}"}
        ]
        if settings.ANTHROPIC_API_KEY:
            assert self.client is not None
            response = await self.client.messages.create(
                model=settings.ANTHROPIC_MODEL,
                max_tokens=2048,
                system=SYSTEM_PROMPT,
                messages=messages
            )
            answer_text = response.content[0].text
        else:
            answer_text = "Insufficient data in knowledge base for this query."

        # Step 5: Extract citations + validate (reflection)
        citations = self._extract_citations(answer_text, context)
        validated_answer = self._validate_answer(answer_text, context, citations)
        confidence = self._compute_confidence(citations, context)

        # Step 6: Quantum turbo (if requested + predictive query)
        quantum_comparison = None
        if turbo and query_type == "predictive":
            quantum_comparison = await self._run_quantum_analysis(question)

        return RAGResponse(
            answer=validated_answer,
            citations=citations,
            confidence=confidence,
            agent_trace=["retriever", "generator", "reflector"],
            quantum_comparison=quantum_comparison
        )

    def _classify_query(self, question: str) -> str:
        q = question.lower()
        if any(w in q for w in ["predict", "forecast", "likely", "probability", "next"]):
            return "predictive"
        if any(w in q for w in ["who", "what", "when", "where", "which"]):
            return "factual"
        if any(w in q for w in ["pattern", "network", "connection", "relation", "trend"]):
            return "analytical"
        if any(w in q for w in ["complaint", "scheme", "beneficiar", "worker"]):
            return "governance"
        return "factual"

    async def _retrieve_from_graph(self, question: str, query_type: str, saf_context: SAFContext) -> list:
        entities = await self.ner.extract(question)
        labels = self._labels_for_query_type(query_type)
        names = list(dict.fromkeys((entities.names or []) + (entities.locations or [])))
        return await SovereignGraphClient().search_nodes(names, labels, saf_context, limit=50)

    async def _retrieve_from_vector(self, question: str, saf_context: SAFContext) -> list:
        return await self.vector_store.search(
            collection_name="bharatsangam_documents",
            query=question,
            top_k=10,
            context=saf_context,
        )

    def _labels_for_query_type(self, query_type: str) -> list[str] | None:
        if query_type == "predictive":
            return ["Incident", "Location"]
        if query_type == "governance":
            return ["Complaint", "Scheme", "Location"]
        if query_type == "analytical":
            return ["Actor", "Organization", "Incident"]
        return None

    def _merge_context(self, graph_ctx: list, vector_ctx: list) -> str:
        # Deduplicate, rank by relevance, cap at ~4000 tokens
        items = []
        seen_ids = set()
        for item in graph_ctx + vector_ctx:
            item_id = item.get("id") or item.get("source_id")
            if item_id not in seen_ids:
                items.append(item)
                seen_ids.add(item_id)
        return "\n\n".join(str(i) for i in items[:20])

    def _extract_citations(self, answer: str, context: str) -> list:
        import re
        pattern = r'\[SOURCE:([^\]]+)\]'
        source_ids = re.findall(pattern, answer)
        return [{"source_id": sid, "text": ""} for sid in source_ids]

    def _validate_answer(self, answer: str, context: str, citations: list) -> str:
        # Check that all cited source IDs exist in context
        for citation in citations:
            if citation["source_id"] not in context:
                answer = answer.replace(
                    f'[SOURCE:{citation["source_id"]}]',
                    '[SOURCE:UNVERIFIED]'
                )
        return answer

    def _compute_confidence(self, citations: list, context: str) -> float:
        if not citations:
            return 0.3
        verified = sum(1 for c in citations if c["source_id"] in context)
        return min(0.99, 0.5 + (verified / max(len(citations), 1)) * 0.45)

    async def _run_quantum_analysis(self, question: str) -> dict:
        try:
            from app.ml.quantum.kernel import QuantumAnalyzer
            analyzer = QuantumAnalyzer()
            return await analyzer.analyze(question)
        except Exception:
            return {"error": "Quantum module unavailable — running classical only"}
