# app/nlp/pipeline.py
import spacy

class NLPPipeline:
    def __init__(self):
        self.nlp = spacy.load("en_core_web_lg")

    def process(self, text: str):
        doc = self.nlp(text)
        entities = [{"text": ent.text, "label": ent.label_} for ent in doc.ents]
        return {"entities": entities}
