import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, Clock, MapPin, Wrench, TrendingUp, PlusCircle, AlertTriangle } from 'lucide-react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import type { SpielplatzRegistrierung, DefektBerichte, DefektMeldung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Lookup-Daten aus den Metadaten
const GERAETE_TYPEN = {
  schaukel: 'Schaukel',
  rutsche: 'Rutsche',
  klettergeruest: 'Klettergerüst',
  wippe: 'Wippe',
  sandkasten: 'Sandkasten',
  karussell: 'Karussell',
  federwippe: 'Federwippe',
  balancierbalken: 'Balancierbalken',
  seilbahn: 'Seilbahn',
  sonstiges: 'Sonstiges',
};

const SCHWEREGRADE = {
  niedrig: 'Niedrig - Kosmetischer Schaden',
  mittel: 'Mittel - Funktionseinschränkung',
  hoch: 'Hoch - Sicherheitsrisiko',
  kritisch: 'Kritisch - Akute Gefahr',
};

const STATUS_OPTIONS = {
  neu: 'Neu gemeldet',
  bearbeitung: 'In Bearbeitung',
  reparatur: 'Reparatur beauftragt',
  abgeschlossen: 'Abgeschlossen',
};

const SCHWEREGRAD_COLORS = {
  niedrig: '#10b981',
  mittel: '#f59e0b',
  hoch: '#ef4444',
  kritisch: '#dc2626',
};

const STATUS_COLORS = {
  neu: '#ef4444',
  bearbeitung: '#f59e0b',
  reparatur: '#3b82f6',
  abgeschlossen: '#10b981',
};

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [spielplaetze, setSpielplaetze] = useState<SpielplatzRegistrierung[]>([]);
  const [defektBerichte, setDefektBerichte] = useState<DefektBerichte[]>([]);
  const [defektMeldungen, setDefektMeldungen] = useState<DefektMeldung[]>([]);

  // Dialog States für neuen Defekt-Bericht
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    betroffener_spielplatz: '',
    geraet_typ: '',
    defekt_beschreibung: '',
    schweregrad: '',
    meldedatum: '',
    melder_vorname: '',
    melder_nachname: '',
    melder_telefon: '',
    melder_email: '',
    status: 'neu' as const,
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);

      const [spielplaetzeData, berichteData, meldungenData] = await Promise.all([
        LivingAppsService.getSpielplatzRegistrierung(),
        LivingAppsService.getDefektBerichte(),
        LivingAppsService.getDefektMeldung(),
      ]);

      setSpielplaetze(spielplaetzeData);
      setDefektBerichte(berichteData);
      setDefektMeldungen(meldungenData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Daten');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateDefektBericht() {
    if (!formData.betroffener_spielplatz || !formData.geraet_typ || !formData.schweregrad || !formData.defekt_beschreibung) {
      alert('Bitte füllen Sie alle Pflichtfelder aus!');
      return;
    }

    try {
      setSubmitting(true);

      // WICHTIG: applookup braucht vollständige URL!
      const spielplatzUrl = createRecordUrl(APP_IDS.SPIELPLATZ_REGISTRIERUNG, formData.betroffener_spielplatz);

      // WICHTIG: date/datetimeminute Format YYYY-MM-DDTHH:MM (ohne Sekunden!)
      const meldedatumForAPI = formData.meldedatum ? formData.meldedatum + 'T12:00' : undefined;

      await LivingAppsService.createDefektBerichteEntry({
        betroffener_spielplatz: spielplatzUrl,
        geraet_typ: formData.geraet_typ as any,
        defekt_beschreibung: formData.defekt_beschreibung,
        schweregrad: formData.schweregrad,
        meldedatum: meldedatumForAPI,
        melder_vorname: formData.melder_vorname,
        melder_nachname: formData.melder_nachname,
        melder_telefon: formData.melder_telefon,
        melder_email: formData.melder_email,
        status: formData.status,
      });

      // Reset & Reload
      setDialogOpen(false);
      setFormData({
        betroffener_spielplatz: '',
        geraet_typ: '',
        defekt_beschreibung: '',
        schweregrad: '',
        meldedatum: '',
        melder_vorname: '',
        melder_nachname: '',
        melder_telefon: '',
        melder_email: '',
        status: 'neu',
      });

      await loadData();
    } catch (err) {
      alert('Fehler beim Erstellen des Defekt-Berichts: ' + (err instanceof Error ? err.message : 'Unbekannter Fehler'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Lade Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              Fehler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">{error}</p>
            <Button onClick={loadData} className="w-full">
              Erneut versuchen
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // KPI Berechnungen
  const offeneDefekte = defektBerichte.filter(d => d.fields.status !== 'abgeschlossen').length;
  const kritischeDefekte = defektBerichte.filter(d =>
    (d.fields.schweregrad === 'hoch' || d.fields.schweregrad === 'kritisch') &&
    d.fields.status !== 'abgeschlossen'
  ).length;
  const neueMeldungen = defektMeldungen.length;
  const abgeschlosseneDefekte = defektBerichte.filter(d => d.fields.status === 'abgeschlossen').length;

  // Defekte nach Status
  const defekteNachStatus = Object.keys(STATUS_OPTIONS).map(status => ({
    name: STATUS_OPTIONS[status as keyof typeof STATUS_OPTIONS],
    value: defektBerichte.filter(d => d.fields.status === status).length,
    color: STATUS_COLORS[status as keyof typeof STATUS_COLORS],
  }));

  // Defekte nach Schweregrad
  const defekteNachSchweregrad = Object.keys(SCHWEREGRADE).map(grad => ({
    name: SCHWEREGRADE[grad as keyof typeof SCHWEREGRADE].split(' - ')[0],
    value: defektBerichte.filter(d => d.fields.schweregrad === grad).length,
  }));

  // Defekte nach Gerätetyp (Top 5)
  const defekteNachGeraet = Object.entries(
    defektBerichte.reduce((acc, d) => {
      const typ = d.fields.geraet_typ || 'unbekannt';
      acc[typ] = (acc[typ] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  )
    .map(([typ, count]) => ({
      name: GERAETE_TYPEN[typ as keyof typeof GERAETE_TYPEN] || typ,
      value: count,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Neueste Defekt-Berichte
  const neuesteDefekte = [...defektBerichte]
    .sort((a, b) => new Date(b.createdat).getTime() - new Date(a.createdat).getTime())
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Spielplatz-Defekt-Management</h1>
            <p className="text-gray-600 mt-1">Übersicht über alle Spielplätze und Defektmeldungen</p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <PlusCircle className="h-5 w-5" />
                Neuer Defekt-Bericht
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Neuen Defekt-Bericht erstellen</DialogTitle>
                <DialogDescription>
                  Erfassen Sie einen neuen Defekt für einen Spielplatz
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                {/* Spielplatz */}
                <div className="grid gap-2">
                  <Label htmlFor="spielplatz">Betroffener Spielplatz *</Label>
                  <Select
                    value={formData.betroffener_spielplatz}
                    onValueChange={(value) => setFormData({ ...formData, betroffener_spielplatz: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Spielplatz auswählen..." />
                    </SelectTrigger>
                    <SelectContent>
                      {spielplaetze.map(s => (
                        <SelectItem key={s.record_id} value={s.record_id}>
                          {s.fields.spielplatz_name || 'Unbenannter Spielplatz'} - {s.fields.strasse} {s.fields.hausnummer}, {s.fields.stadt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Gerätetyp */}
                <div className="grid gap-2">
                  <Label htmlFor="geraet_typ">Spielgerät *</Label>
                  <Select
                    value={formData.geraet_typ}
                    onValueChange={(value) => setFormData({ ...formData, geraet_typ: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Gerätetyp auswählen..." />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(GERAETE_TYPEN).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Beschreibung */}
                <div className="grid gap-2">
                  <Label htmlFor="beschreibung">Defekt-Beschreibung *</Label>
                  <Textarea
                    id="beschreibung"
                    placeholder="Beschreiben Sie den Defekt..."
                    value={formData.defekt_beschreibung}
                    onChange={(e) => setFormData({ ...formData, defekt_beschreibung: e.target.value })}
                    rows={4}
                  />
                </div>

                {/* Schweregrad */}
                <div className="grid gap-2">
                  <Label>Schweregrad *</Label>
                  <RadioGroup
                    value={formData.schweregrad}
                    onValueChange={(value) => setFormData({ ...formData, schweregrad: value })}
                  >
                    {Object.entries(SCHWEREGRADE).map(([key, label]) => (
                      <div key={key} className="flex items-center space-x-2">
                        <RadioGroupItem value={key} id={key} />
                        <Label htmlFor={key} className="font-normal cursor-pointer">
                          {label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                {/* Meldedatum */}
                <div className="grid gap-2">
                  <Label htmlFor="meldedatum">Meldedatum</Label>
                  <Input
                    id="meldedatum"
                    type="date"
                    value={formData.meldedatum}
                    onChange={(e) => setFormData({ ...formData, meldedatum: e.target.value })}
                  />
                </div>

                {/* Melder-Daten */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="vorname">Vorname Melder</Label>
                    <Input
                      id="vorname"
                      value={formData.melder_vorname}
                      onChange={(e) => setFormData({ ...formData, melder_vorname: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="nachname">Nachname Melder</Label>
                    <Input
                      id="nachname"
                      value={formData.melder_nachname}
                      onChange={(e) => setFormData({ ...formData, melder_nachname: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="telefon">Telefonnummer</Label>
                    <Input
                      id="telefon"
                      type="tel"
                      value={formData.melder_telefon}
                      onChange={(e) => setFormData({ ...formData, melder_telefon: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">E-Mail</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.melder_email}
                      onChange={(e) => setFormData({ ...formData, melder_email: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={submitting}>
                  Abbrechen
                </Button>
                <Button onClick={handleCreateDefektBericht} disabled={submitting}>
                  {submitting ? 'Wird erstellt...' : 'Defekt-Bericht erstellen'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Offene Defekte</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{offeneDefekte}</div>
              <p className="text-xs text-gray-600 mt-1">
                Noch nicht abgeschlossen
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Kritische Defekte</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{kritischeDefekte}</div>
              <p className="text-xs text-gray-600 mt-1">
                Hoch & Kritisch
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Neue Meldungen</CardTitle>
              <Clock className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{neueMeldungen}</div>
              <p className="text-xs text-gray-600 mt-1">
                Von Bürgern gemeldet
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Abgeschlossen</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{abgeschlosseneDefekte}</div>
              <p className="text-xs text-gray-600 mt-1">
                Erfolgreich behoben
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Status-Verteilung */}
          <Card>
            <CardHeader>
              <CardTitle>Defekte nach Status</CardTitle>
              <CardDescription>Aktuelle Bearbeitungsstände</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={defekteNachStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {defekteNachStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Schweregrade */}
          <Card>
            <CardHeader>
              <CardTitle>Defekte nach Schweregrad</CardTitle>
              <CardDescription>Einschätzung der Dringlichkeit</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={defekteNachSchweregrad}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Gerätetypen & Neueste Defekte */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Top Gerätetypen */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-5 w-5" />
                Häufigste Defekte (nach Gerätetyp)
              </CardTitle>
              <CardDescription>Top 5 betroffene Spielgeräte</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={defekteNachGeraet} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Neueste Defekt-Berichte */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Neueste Defekt-Berichte
              </CardTitle>
              <CardDescription>Letzte 5 gemeldete Defekte</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {neuesteDefekte.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">Keine Defekt-Berichte vorhanden</p>
                ) : (
                  neuesteDefekte.map((defekt) => {
                    const spielplatzId = extractRecordId(defekt.fields.betroffener_spielplatz);
                    const spielplatz = spielplatzId ? spielplaetze.find(s => s.record_id === spielplatzId) : null;

                    return (
                      <div key={defekt.record_id} className="flex items-start justify-between border-b pb-3 last:border-0 last:pb-0">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <p className="text-sm font-medium">
                              {spielplatz?.fields.spielplatz_name || 'Unbekannter Spielplatz'}
                            </p>
                          </div>
                          <p className="text-sm text-gray-600 pl-6">
                            {GERAETE_TYPEN[defekt.fields.geraet_typ as keyof typeof GERAETE_TYPEN] || defekt.fields.geraet_typ}
                          </p>
                          <p className="text-xs text-gray-500 pl-6">
                            {format(new Date(defekt.createdat), 'dd.MM.yyyy HH:mm', { locale: de })} Uhr
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge
                            style={{
                              backgroundColor: SCHWEREGRAD_COLORS[defekt.fields.schweregrad as keyof typeof SCHWEREGRAD_COLORS] || '#6b7280',
                              color: 'white',
                            }}
                          >
                            {SCHWEREGRADE[defekt.fields.schweregrad as keyof typeof SCHWEREGRADE]?.split(' - ')[0] || defekt.fields.schweregrad}
                          </Badge>
                          <Badge variant="outline">
                            {STATUS_OPTIONS[defekt.fields.status as keyof typeof STATUS_OPTIONS] || defekt.fields.status}
                          </Badge>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Spielplätze-Übersicht */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Registrierte Spielplätze ({spielplaetze.length})
            </CardTitle>
            <CardDescription>Alle verwalteten Spielplätze im System</CardDescription>
          </CardHeader>
          <CardContent>
            {spielplaetze.length === 0 ? (
              <div className="text-center py-8">
                <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Noch keine Spielplätze registriert</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {spielplaetze.map((spielplatz) => {
                  const defekteCount = defektBerichte.filter(d => {
                    const spielplatzId = extractRecordId(d.fields.betroffener_spielplatz);
                    return spielplatzId === spielplatz.record_id;
                  }).length;

                  const offeneDefekteCount = defektBerichte.filter(d => {
                    const spielplatzId = extractRecordId(d.fields.betroffener_spielplatz);
                    return spielplatzId === spielplatz.record_id && d.fields.status !== 'abgeschlossen';
                  }).length;

                  return (
                    <Card key={spielplatz.record_id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">
                          {spielplatz.fields.spielplatz_name || 'Unbenannter Spielplatz'}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {spielplatz.fields.strasse} {spielplatz.fields.hausnummer}
                          <br />
                          {spielplatz.fields.postleitzahl} {spielplatz.fields.stadt}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Defekte gesamt:</span>
                          <Badge variant="secondary">{defekteCount}</Badge>
                        </div>
                        {offeneDefekteCount > 0 && (
                          <div className="flex items-center justify-between text-sm mt-2">
                            <span className="text-gray-600">Davon offen:</span>
                            <Badge variant="destructive">{offeneDefekteCount}</Badge>
                          </div>
                        )}
                        {spielplatz.fields.ansprechpartner_vorname && (
                          <div className="mt-3 pt-3 border-t text-xs text-gray-600">
                            <p>Ansprechpartner:</p>
                            <p className="font-medium">
                              {spielplatz.fields.ansprechpartner_vorname} {spielplatz.fields.ansprechpartner_nachname}
                            </p>
                            {spielplatz.fields.telefon && (
                              <p className="text-xs">{spielplatz.fields.telefon}</p>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
