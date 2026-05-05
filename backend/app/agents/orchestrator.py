# app/agents/orchestrator.py
from langgraph.graph import StateGraph, END
from typing import TypedDict, List, Optional
import asyncio

class AgentState(TypedDict):
    query: str
    query_type: str          # factual | analytical | predictive | governance
    sub_tasks: List[str]
    graph_context: dict
    vector_context: dict
    specialist_results: dict
    final_answer: Optional[str]
    citations: dict
    confidence: float
    agent_trace: List[str]

class IntelligenceWorkflow:
    def __init__(self, planner, retriever, fin_analyst, geo_analyst,
                 social_analyst, governance_agent, reflector):
        self.planner = planner
        self.retriever = retriever
        self.fin_analyst = fin_analyst
        self.geo_analyst = geo_analyst
        self.social_analyst = social_analyst
        self.governance_agent = governance_agent
        self.reflector = reflector
        self.graph = self._build_graph()

    def _build_graph(self) -> StateGraph:
        g = StateGraph(AgentState)

        g.add_node("planner", self.planner.run)
        g.add_node("retriever", self.retriever.run)
        g.add_node("financial_analyst", self.fin_analyst.run)
        g.add_node("geospatial_analyst", self.geo_analyst.run)
        g.add_node("social_analyst", self.social_analyst.run)
        g.add_node("governance_agent", self.governance_agent.run)
        g.add_node("reflector", self.reflector.run)

        g.set_entry_point("planner")
        g.add_edge("planner", "retriever")

        g.add_conditional_edges(
            "retriever",
            self._route_to_specialist,
            {
                "financial": "financial_analyst",
                "geospatial": "geospatial_analyst",
                "social": "social_analyst",
                "governance": "governance_agent",
                "simple": "reflector"
            }
        )

        for specialist in ["financial_analyst", "geospatial_analyst",
                           "social_analyst", "governance_agent"]:
            g.add_edge(specialist, "reflector")

        g.add_edge("reflector", END)
        return g.compile()

    def _route_to_specialist(self, state: AgentState) -> str:
        q = state["query"].lower()
        if any(w in q for w in ["fund", "hawala", "financ", "money", "transfer"]):
            return "financial"
        if any(w in q for w in ["location", "route", "terrain", "map", "district", "border"]):
            return "geospatial"
        if any(w in q for w in ["social", "sentiment", "chatter", "twitter", "news", "narrative"]):
            return "social"
        if any(w in q for w in ["complaint", "scheme", "beneficiar", "worker", "grievance"]):
            return "governance"
        return "simple"

    async def run(self, query: str, lang: str = "en") -> AgentState:
        initial_state = AgentState(
            query=query, query_type="", sub_tasks=[],
            graph_context={}, vector_context={},
            specialist_results={}, final_answer=None,
            citations={}, confidence=0.0, agent_trace=[]
        )
        return await self.graph.ainvoke(initial_state)