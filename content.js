// Die drei Spuren haben jeweils drei Stationen. Eine Station dauert vier Prozent des Scrollwegs.
const groups = ['Projekte','Texte','Persönliches']
const records = [
 ['Augmented Reality','Tracking mit und ohne Marker','Digitale Objekte im Raum verankern.'],
 ['Semantische Suche','RAG mit Vektordatenbanken','Passende Textstellen für eine Antwort finden.'],
 ['Sprachverarbeitung','Vom Gesprächsprotokoll zur Dokumentation','Diarisierung, Transkription und Extraktion.'],
 ['Model Collapse','2026  /  Machine Learning','Was geht verloren, wenn Modelle von Modellen lernen?'],
 ['Visualisierungsmethoden in Python','2025  /  Datenvisualisierung','Welche Darstellung macht einen Vergleich leichter?'],
 ['KI im Haushalt','2025  /  Künstliche Intelligenz','Welche Arbeit im Alltag kann KI abnehmen?'],
 ['Verheiratet','Persönliche Notiz',''],
 ['Mehrfacher Familienvater','Persönliche Notiz',''],
 ['Sportlich aktiv','Persönliche Notiz','']
]
const ethics=['Könnte ich bessere Antworten geben, wenn ich das Verhalten meines Nutzers überwache?', 'Darf ich das deshalb ohne seine Zustimmung?']
const reply=['Benito ist Familienvater und Softwareentwickler. Er studiert Data Science und liebt Logik und einen gesunden Lebensstil.', 'Er mag sachliche Argumente und prüft gern, ob seine Überzeugungen zusammenpassen.', 'Frag ihn am besten selbst.']
const chapters=[
 [0,0,'Die Frage'],[6,12,'Agent Harness'],[16,20,'Tool-Aufruf'],
 [23,25,'Projekte'],[35,37,'Texte'],[47,49,'Persönliches'],
 [59,65,'Im Modell'],[70,73,'Gedankenexperiment'],[83,86,'Synthese'],[90,100,'Antwort']
]
const stops=[0,12,20,...records.map((_,i)=>25+4*i),65,73,80,86,100]
