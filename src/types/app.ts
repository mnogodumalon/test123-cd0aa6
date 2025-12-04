// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface SpielplatzRegistrierung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    spielplatz_name?: string;
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
    standort?: string;
    ansprechpartner_vorname?: string;
    ansprechpartner_nachname?: string;
    telefon?: string;
    email?: string;
    beschreibung?: string;
  };
}

export interface DefektBerichte {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    betroffener_spielplatz?: string; // applookup -> URL zu 'SpielplatzRegistrierung' Record
    geraet_typ?: 'schaukel' | 'rutsche' | 'klettergeruest' | 'wippe' | 'sandkasten' | 'karussell' | 'federwippe' | 'balancierbalken' | 'seilbahn' | 'sonstiges';
    defekt_beschreibung?: string;
    schweregrad?: string;
    defekt_foto?: string;
    meldedatum?: string; // Format: YYYY-MM-DD oder ISO String
    melder_vorname?: string;
    melder_nachname?: string;
    melder_telefon?: string;
    melder_email?: string;
    status?: 'neu' | 'bearbeitung' | 'reparatur' | 'abgeschlossen';
  };
}

export interface DefektMeldung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    spielplatz?: string; // applookup -> URL zu 'SpielplatzRegistrierung' Record
    spielgeraet?: 'schaukel' | 'rutsche' | 'klettergeruest' | 'wippe' | 'sandkasten' | 'karussell' | 'federwippe' | 'balancierbalken' | 'seilbahn' | 'sonstiges';
    problem_beschreibung?: string;
    gefahr_einschaetzung?: string;
    foto_defekt?: string;
    vorname?: string;
    nachname?: string;
    telefonnummer?: string;
    email_adresse?: string;
  };
}

export const APP_IDS = {
  SPIELPLATZ_REGISTRIERUNG: '68c05bae2b8cd5e316b91d4e',
  DEFEKT_BERICHTE: '68c05bba51b46f1aa404de28',
  DEFEKT_MELDUNG: '68c05bbab557bec2ad9ea8ec',
} as const;

// Helper Types for creating new records
export type CreateSpielplatzRegistrierung = SpielplatzRegistrierung['fields'];
export type CreateDefektBerichte = DefektBerichte['fields'];
export type CreateDefektMeldung = DefektMeldung['fields'];