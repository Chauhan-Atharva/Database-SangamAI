# app/nlp/ner.py
import spacy
from typing import List, Dict

class NERPipeline:
    def __init__(self):
        # Using the large model for better entity recognition in intelligence queries
        try:
            self.nlp = spacy.load("en_core_web_lg")
        except OSError:
            # Fallback to small model if large one isn't downloaded
            self.nlp = spacy.load("en_core_web_sm")

    async def extract(self, text: str) -> Dict[str, List[str]]:
        """
        Extract entities from query text.
        Returns a dictionary with 'names' and 'locations'.
        """
        doc = self.nlp(text)
        
        # Simple extraction logic
        names = [ent.text for ent in doc.ents if ent.label_ in ["PERSON", "ORG"]]
        locations = [ent.text for ent in doc.ents if ent.label_ in ["GPE", "LOC", "FAC"]]
        
        return {
            "names": list(set(names)),
            "locations": list(set(locations))
        }
