# Taken

Takenlijst voor leveringen en ophalingen (TSP Kortrijk / TSP Charleroi).

- Leverbonnummer, bedrijf, type, chauffeur, levering of ophaling, vestiging en beschrijving
- Zoeken, filteren, uitzonderingen, rechtzetting van adres
- PDF van afgewerkte taken en kopiëren voor mail

Inloggen gaat met Google. De taken staan in Firebase (Firestore) en zijn op elk toestel dezelfde. Wie toegang heeft, staat in de Firestore-regels (zie `firestore.rules`).

Postcodes: openbare lijst van [jief/zipcode-belgium](https://github.com/jief/zipcode-belgium).
