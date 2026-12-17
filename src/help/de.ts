import type { HelpContent } from './types'

const de: HelpContent = {
  title: 'Hilfe & Anleitung',
  intro: 'Alles über Tournue: wie du ein Turnier vom ersten Teilnehmenden bis zum Final durchführst, alle Formate und Sportarten, wie Resultate und Tabellen funktionieren und wie Spieler und Fans live mitverfolgen.',
  searchLabel: 'Hilfe durchsuchen',
  noResults: 'Nichts gefunden. Versuche ein anderes Wort.',
  contents: 'Inhalt',
  labels: {
    sport: 'Sportart',
    scoring: 'Wertung',
    draws: 'Unentschieden',
    points: 'Punkte S / U / N',
    bestOf: 'Best of',
    formats: 'Formate',
    defaultFormat: 'Vorgeschlagenes Format',
    yes: 'Ja',
    no: 'Nein',
    scoringKinds: { score: 'Resultat', sets: 'Sätze', outcome: 'Sieg / Remis / Niederlage' },
    tiebreaker: 'Kriterium',
    meaning: 'Was verglichen wird',
    usedBy: 'Verwendet bei',
    tiebreakers: {
      points: 'Total der Punkte aus Siegen, Unentschieden und Niederlagen.',
      head_to_head: 'Eine Mini-Tabelle nur aus den Spielen zwischen den Punktgleichen (Punkte, dann Differenz).',
      difference: 'Erzielt minus erhalten (Tore, Sätze, Punkte, Legs, ...).',
      scored: 'Total erzielt (Tore, Sätze, Punkte, ...).',
      wins: 'Anzahl gewonnener Spiele.',
      buchholz: 'Summe der Punkte aller Gegner, gegen die du gespielt hast. Ein Sieg gegen starke Gegner zählt mehr.',
    },
    tiebreakerNames: { points: 'Punkte', head_to_head: 'Direktvergleich', difference: 'Differenz', scored: 'Erzielt', wins: 'Siege', buchholz: 'Buchholz' },
    orderBySport: 'Reihenfolge pro Sportart',
    soon: 'bald',
  },
  chapters: [
    {
      id: 'start',
      title: 'Erste Schritte',
      icon: 'rocket',
      sections: [
        {
          id: 'what-is-tournue',
          title: 'Was ist Tournue?',
          blocks: [
            { type: 'p', text: 'Tournue ist eine Web-App, um Turniere für fast jede Sportart oder jedes Spiel zu organisieren: Fussball, Futsal, Fussball-Videospiele (EA FC / eFootball), Padel, Tennis, Tischtennis, Badminton, Volleyball, Basketball, Handball, Unihockey, Darts, Schach, E-Sport und alles andere.' },
            { type: 'p', text: 'Du erstellst das Turnier, fügst Teilnehmende hinzu und generierst die Spiele. Während des Events trägst du Resultate ein, und **alle, die das Turnier verfolgen, sehen jedes Resultat sofort**, auf dem Handy oder auf einem Grossbildschirm vor Ort. Niemand muss die Seite neu laden.' },
            { type: 'list', items: [
              '**Organisatoren** brauchen ein Konto.',
              '**Spieler** brauchen nur ein Konto, wenn die Turnierleitung sie sich selbst anmelden lässt (siehe *Spieler und Anmeldung*). **Fans** brauchen nichts: Sie öffnen einen Link oder scannen einen QR-Code.',
              'Funktioniert auf Handy, Tablet und Computer, auf Englisch, Deutsch und Portugiesisch, im hellen oder dunklen Design.',
            ] },
          ],
        },
        {
          id: 'quick-start',
          title: 'Dein erstes Turnier in 5 Schritten',
          blocks: [
            { type: 'steps', items: [
              '**Anmelden** (oben rechts). Mit E-Mail-Link oder Passwort.',
              '**Turnier erstellen**: Sportart wählen, Namen geben, festlegen, wo gespielt wird und wer es sehen darf.',
              '**Teilnehmende hinzufügen** im Tab *Teilnehmende*: Namen einfügen, einer pro Zeile. Oder Spieler sich im Tab *Anmeldung* selbst anmelden lassen.',
              '**Phase erstellen** im Tab *Spielplan*: Format wählen (Liga, K.-o., Americano, ...) und *Phase erstellen* drücken. Alle Spiele werden generiert.',
              '**Teilen und spielen**: Link senden oder QR-Code aus dem Tab *Teilen* zeigen, dann Spiele antippen und Resultate eintragen.',
            ] },
            { type: 'tip', text: 'Probiere es zuerst mit einem Testturnier und ein paar erfundenen Namen. Danach kannst du es unter *Teilen → Gefahrenzone* löschen.' },
          ],
        },
        {
          id: 'account',
          title: 'Anmelden',
          blocks: [
            { type: 'p', text: 'Es gibt zwei Arten, dich anzumelden:' },
            { type: 'list', items: [
              '**E-Mail-Link**: E-Mail-Adresse eingeben und *Link senden* drücken. E-Mail öffnen und auf den Link klicken; du bist angemeldet, ohne Passwort.',
              '**Passwort**: E-Mail und Passwort eingeben. Um so ein Konto zu erstellen, *Neues Konto erstellen* ankreuzen und optional deinen Namen eingeben. Eventuell musst du zuerst deine E-Mail-Adresse bestätigen.',
            ] },
            { type: 'p', text: 'Nach der Anmeldung zeigt *Meine Turniere* alle Turniere, die du organisierst, und unter *Ich spiele mit* die Turniere, bei denen du als Spieler dabei bist.' },
            { type: 'p', text: '**Dein Name** ist der Name aus deinem Profil und gilt in jedem Turnier, bei dem du mitspielst. Du änderst ihn im Benutzermenü unter *Profil*; deine Anmeldungen in Turnieren werden automatisch umbenannt (Teamnamen bleiben, wie sie sind).' },
            { type: 'p', text: 'Ebenfalls unter *Profil*: ein **Foto** hochladen (erscheint im Benutzermenü und neben deinem Namen in Turnieren, in denen du allein spielst; Paare und Teams behalten ihre Initialen), deine **E-Mail-Adresse** ändern (bestätige die Änderung von der alten und der neuen Adresse aus) und ein **Passwort** festlegen oder ändern, damit du dich ohne E-Mail-Link anmelden kannst.' },
            { type: 'tip', text: 'Keine E-Mail erhalten? Spam-Ordner prüfen und eine Minute warten. Anmelde-E-Mails sind pro Stunde begrenzt, fordere also nicht viele Links hintereinander an.' },
          ],
        },
      ],
    },
    {
      id: 'organise',
      title: 'Organisieren',
      icon: 'clipboard',
      sections: [
        {
          id: 'create',
          title: 'Ein Turnier erstellen',
          blocks: [
            { type: 'p', text: 'Gehe zu *Meine Turniere → Neues Turnier*. Das Formular hat drei Teile.' },
            { type: 'p', text: '**Sportart oder Spiel.** Die Sportart setzt sinnvolle Standardwerte: wie ein Resultat eingetragen wird (Resultat, Sätze oder Sieg/Remis/Niederlage), ob es Unentschieden gibt, Punkte pro Resultat, Kriterien bei Punktgleichheit und welche Formate angeboten werden. Die vollständige Liste findest du unter *Sportarten*.' },
            { type: 'p', text: '**Details.**' },
            { type: 'list', items: [
              '**Name**: überall sichtbar, bis 120 Zeichen.',
              '**Wo wird gespielt?** *Vor Ort*, *Online* oder *Hybrid*. Bei Online-Turnieren heisst das Ortsfeld *Plattform* (z. B. PS5, Discord). Fussball-Videospiele und E-Sport starten als *Online*.',
              '**Wer darf es sehen?** Siehe *Sichtbarkeit* unten. Standard ist *Nur mit Link*.',
              '**Beginn**, **Ort / Plattform** und **Beschreibung**: optional, auf der öffentlichen Seite sichtbar.',
            ] },
            { type: 'p', text: '**Wertung.** Punkte für Sieg, Unentschieden und Niederlage (halbe Punkte möglich, z. B. 0.5 für ein Remis im Schach) und bei Satzsportarten die Anzahl Sätze (*Best of* 1, 3, 5 oder 7).' },
            { type: 'warn', text: 'Name, Sportart, Sichtbarkeit und Wertung können nach dem Erstellen noch nicht in der App geändert werden. Prüfe sie, bevor du *Turnier erstellen* drückst.' },
          ],
        },
        {
          id: 'visibility',
          title: 'Sichtbarkeit: wer es sehen darf',
          blocks: [
            { type: 'table', head: ['Einstellung', 'Wer das Turnier sieht'], rows: [
              ['Öffentlich', 'Alle mit dem Link. Wird zusätzlich in einem öffentlichen Turnierverzeichnis erscheinen (bald); bis dahin wie *Nur mit Link*.'],
              ['Nur mit Link', 'Alle, die den Link haben oder den QR-Code scannen. Nirgends aufgelistet. (Standard)'],
              ['Privat', 'Nur die Organisatoren und die angemeldeten Spieler. Alle anderen sehen *Dieses Turnier existiert nicht oder ist privat*. Mit einem gültigen Einladungslink kann man sich trotzdem anmelden.'],
            ] },
            { type: 'p', text: 'Ändern können immer nur Organisatoren, egal welche Sichtbarkeit.' },
          ],
        },
        {
          id: 'participants',
          title: 'Teilnehmende und Setzliste',
          blocks: [
            { type: 'p', text: 'Im Tab *Teilnehmende*:' },
            { type: 'list', items: [
              '**Art** wählen: *Spieler/in*, *Paar* oder *Team* (je nach Sportart, z. B. Padel bietet Paare und Spieler, Fussball Teams).',
              '**Namen** einfügen, einer pro Zeile oder mit Komma getrennt, und *Hinzufügen* drücken. Du kannst später weitere hinzufügen.',
              'Die **Reihenfolge der Liste ist die Setzliste**: Nr. 1 ist die stärkste. Mit dem Pfeil jemanden nach oben schieben oder mit *Setzliste mischen* zufällig auslosen.',
              'Mit dem Papierkorb jemanden entfernen.',
            ] },
            { type: 'p', text: 'Die Setzliste ist wichtig: Sie bestimmt die Gruppen (Schlangen-Auslosung), wer im K.-o. ein Freilos erhält, die erste Runde im Schweizer System und die erste Mexicano-Runde.' },
            { type: 'tip', text: 'Bei Paaren und Teams den Paar- oder Teamnamen eingeben, z. B. "Ana & Rui" oder "FC Beispiel".' },
            { type: 'warn', text: 'Eine Phase verwendet die Teilnehmenden und die Setzliste **zum Zeitpunkt der Erstellung**. Später hinzugefügte oder umsortierte Teilnehmende werden nicht automatisch übernommen; lösche die Phase und erstelle sie neu (dabei werden ihre Resultate gelöscht).' },
            { type: 'p', text: 'Spieler können sich auch **selbst anmelden**, mit eigenem Konto (siehe *Spieler und Anmeldung*). Ihre Anmeldungen zeigen die Namen der Spieler, und Anmeldungen, die auf deine Bestätigung warten, erscheinen über der Liste. Ist *Konto erforderlich* eingeschaltet, kannst du keine Namen von Hand hinzufügen.' },
          ],
        },
        {
          id: 'stages',
          title: 'Phasen und Spielplan',
          blocks: [
            { type: 'p', text: 'Eine **Phase** ist ein Abschnitt des Turniers mit einem Format: eine Gruppenphase, ein K.-o., ein Americano, ... Wähle im Tab *Spielplan* das **Format**, setze die Optionen, prüfe die Vorschau (z. B. *45 Spiele in 9 Runden*) und drücke **Phase erstellen**. Alle Spiele werden auf einmal erstellt (bei Schweizer System und Mexicano: die erste Runde).' },
            { type: 'p', text: 'Jede Phase erhält einen eigenen Tab neben *Spielplan*, in dem du Resultate einträgst. Die Liste rechts zeigt, wie viele Spiele gespielt sind. Der Papierkorb löscht eine Phase mit allen Spielen und Resultaten (mit Bestätigung).' },
            { type: 'p', text: 'Du kannst mehrere Phasen in einem Turnier erstellen. Jede neue Phase verwendet **alle bereiten Anmeldungen** in der aktuellen Setzliste: Wartende Anmeldungen und Teams mit zu wenig Spielern werden ausgelassen (der Tab *Spielplan* zeigt dir, wie viele).' },
            { type: 'soon', text: 'Eine K.-o.-Phase aus den Qualifizierten einer Gruppenphase erstellen (z. B. Erster Gruppe A gegen Zweiter Gruppe B) kommt bald.' },
          ],
        },
        {
          id: 'scores',
          title: 'Resultate eintragen',
          blocks: [
            { type: 'p', text: 'Öffne den Tab der Phase und **tippe auf ein Spiel**. Der Resultat-Dialog passt sich an Sportart und Format an:' },
            { type: 'list', items: [
              '**Resultat** (Fussball, Basketball, Darts, E-Sport, EA FC, Americano-Punkte, ...): beide Zahlen eingeben.',
              '**Sätze** (Padel, Tennis, Tischtennis, Badminton, Volleyball): die Games jedes Satzes eingeben; mit *Satz hinzufügen* weitere Sätze. Ein Match-Tiebreak wird als letzter Satz eingetragen (z. B. 10–8).',
              '**Sieg / Remis / Niederlage** (Schach): auf den Sieger tippen oder auf *Unentschieden*.',
            ] },
            { type: 'p', text: 'Dann wählen:' },
            { type: 'list', items: [
              '**Als Live speichern**: Das Spiel läuft. Zuschauende sehen den aktuellen Stand und ein rotes *LIVE*; das Spiel erscheint auch unter *Jetzt live*. Live-Stände zählen noch nicht für die Tabelle.',
              '**Endresultat**: Das Spiel ist beendet und zählt für die Tabelle. Im K.-o. rückt der Sieger automatisch ins nächste Spiel vor.',
              '**Zurücksetzen**: zurück auf nicht gespielt; das Resultat wird gelöscht.',
            ] },
            { type: 'p', text: 'Ist *Endresultat* ausgegraut, ist das Resultat nicht vollständig: z. B. erst ein Satz bei Best of 3 oder ein Unentschieden, wo keines möglich ist.' },
            { type: 'p', text: '**Unentschieden im K.-o.** (z. B. Penaltyschiessen): den Gleichstand eintragen (z. B. 1–1) und mit den erscheinenden Knöpfen den Sieger wählen.' },
            { type: 'p', text: '**Fehler**: Spiel erneut öffnen und das richtige Resultat speichern. Die Tabelle aktualisiert sich sofort, und im K.-o. rückt der richtige Teilnehmende ins nächste Spiel.' },
            { type: 'warn', text: 'Korrigiere im K.-o. ein Resultat, **bevor** das nächste Spiel gespielt wurde. Sonst behält das nächste Spiel sein Resultat, obwohl ein Spieler gewechselt hat.' },
            { type: 'tip', text: 'Ein Spiel, dessen Gegner noch nicht feststehen (z. B. der Final vor den Halbfinals), kann nicht gewertet werden; du siehst eine Meldung.' },
          ],
        },
        {
          id: 'status',
          title: 'Turnierstatus',
          blocks: [
            { type: 'p', text: 'Oben auf der Organisationsseite setzt du den Status: **Entwurf**, **Anmeldung**, **Live** oder **Beendet**. Er erscheint in *Meine Turniere* (laufende Turniere sind hervorgehoben). Spieler können sich nur anmelden, solange der Status **Anmeldung** ist, und ihre Anmeldung nur bearbeiten oder zurückziehen, bevor das Turnier **Live** ist. Sonst sperrt der Status nichts: Du kannst jederzeit bearbeiten und Resultate eintragen.' },
          ],
        },
        {
          id: 'organisers',
          title: 'Organisatoren und Schiedsrichter',
          blocks: [
            { type: 'p', text: 'Jedes Turnier hat Personen mit einer von drei Rollen:' },
            { type: 'table', head: ['Rolle', 'Darf'], rows: [
              ['Besitzer', 'Alles, auch das Turnier löschen. Wer das Turnier erstellt, ist Besitzer und kann nicht entfernt werden.'],
              ['Admin', 'Alles ausser das Turnier löschen: Teilnehmende, Phasen, Resultate, Status.'],
              ['Schiedsrichter', 'Nur Resultate eintragen und korrigieren.'],
            ] },
            { type: 'soon', text: 'Admins und Schiedsrichter aus der App einladen kommt bald. Die Berechtigungen werden bereits von der Datenbank durchgesetzt.' },
          ],
        },
        {
          id: 'delete',
          title: 'Ein Turnier löschen',
          blocks: [
            { type: 'p', text: 'Öffne das Turnier, gehe zu **Teilen → Gefahrenzone → Turnier löschen** und bestätige. Turnier, Teilnehmende, Phasen und alle Resultate werden endgültig gelöscht, und der öffentliche Link funktioniert nicht mehr. Nur der Besitzer kann das.' },
          ],
        },
      ],
    },
    {
      id: 'registration',
      title: 'Spieler und Anmeldung',
      icon: 'account',
      sections: [
        {
          id: 'self-registration',
          title: 'Spieler melden sich selbst an',
          blocks: [
            { type: 'p', text: 'Statt alle Namen selbst einzutippen, kannst du Spieler **sich mit eigenem Konto anmelden** lassen. Sie öffnen einen Anmeldelink, melden sich an oder erstellen ein kostenloses Konto und sind im Turnier. Du bestimmst, wer sich anmelden darf, ob du jede Anmeldung bestätigst und wie viele Plätze es gibt.' },
            { type: 'table', head: ['Wer kann sich anmelden?', 'Bedeutung'], rows: [
              ['Geschlossen', 'Nur du fügst Teilnehmende per Name hinzu. (Standard)'],
              ['Nur mit Einladung', 'Spieler brauchen einen Einladungslink oder -code von dir.'],
              ['Offen', 'Alle mit dem Anmeldelink können sich anmelden.'],
            ] },
            { type: 'p', text: '**Eine Anmeldung ist** je nach Sportart ein Spieler, ein Paar oder ein Team. Einzelspieler melden sich allein an. Bei Paaren und Teams erstellt der erste Spieler das Team und lädt die anderen ein, die sich alle mit eigenem Konto anmelden (siehe *Teams und Paare*).' },
            { type: 'tip', text: 'Du kannst beides mischen: einige Namen von Hand hinzufügen und andere sich selbst anmelden lassen, ausser du schaltest *Konto erforderlich* ein.' },
          ],
        },
        {
          id: 'registration-setup',
          title: 'Anmeldung einrichten',
          blocks: [
            { type: 'steps', items: [
              'Öffne dein Turnier und wechsle in den Tab **Anmeldung**.',
              'Wähle unter **Wer kann sich anmelden?** *Nur mit Einladung* oder *Offen*.',
              'Prüfe **Eine Anmeldung ist** (Spieler, Paar oder Team). Bei Teams legst du die minimale und maximale Spielerzahl pro Team fest.',
              'Optional: **Max. Anmeldungen** setzen und **Jede Anmeldung bestätigen**, **Konto erforderlich** oder **Teams mit freien Plätzen zeigen** einschalten.',
              'Drücke **Anmeldung öffnen**. Der Turnierstatus wird *Anmeldung*; ab jetzt können sich Spieler anmelden.',
              'Teile den Anmeldelink oder die Einladungscodes (siehe nächster Abschnitt). Wenn alle dabei sind, drücke **Anmeldung schliessen** oder setze den Status auf *Live*.',
            ] },
            { type: 'warn', text: 'Sobald sich Spieler angemeldet haben, lässt sich die Art der Anmeldung (Spieler, Paar oder Team) nicht mehr ändern.' },
          ],
        },
        {
          id: 'invites',
          title: 'Anmeldelinks und Einladungscodes',
          blocks: [
            { type: 'p', text: 'Bei **offener** Anmeldung gibt es im Tab *Anmeldung* einen Anmeldelink mit QR-Code. Alle, die ihn haben, können sich anmelden.' },
            { type: 'p', text: 'Bei **Nur mit Einladung** erstellst du mit *Neue Einladung* **Einladungscodes**. Jeder Code hat einen eigenen Link und QR-Code; Spieler können den Code auch auf der Anmeldeseite eintippen. Der neueste aktive Code wird mit grossem QR-Code angezeigt.' },
            { type: 'list', items: [
              '**Max. Nutzungen**: Der Code funktioniert nicht mehr, sobald sich so viele Spieler damit angemeldet haben.',
              '**Läuft ab**: nie oder nach 1, 7 oder 30 Tagen.',
              'Einen Code jederzeit **ausschalten** (und wieder einschalten) oder löschen. Bereits angemeldete Spieler bleiben dabei.',
            ] },
            { type: 'tip', text: 'Bei offener Anmeldung zeigt der Grossbildschirm *Scannen & anmelden* statt des QR-Codes der Live-Seite. Einladungscodes erscheinen nie auf dem Grossbildschirm.' },
          ],
        },
        {
          id: 'joining',
          title: 'Anmelden als Spieler',
          blocks: [
            { type: 'steps', items: [
              'Öffne den Anmeldelink oder scanne den QR-Code.',
              'Noch nicht angemeldet? Drücke **Konto erstellen** oder **Ich habe ein Konto**. Nach der Anmeldung (auch über den E-Mail-Link) kommst du automatisch auf dieselbe Seite zurück.',
              'Falls verlangt, gib den **Einladungscode** ein.',
              'Du meldest dich mit dem **Namen aus deinem Profil** an (bei Online-Turnieren auch Gamertag und Plattform angeben) und drückst **Anmelden**. Bei Paaren und Teams: ein Team erstellen oder einem beitreten.',
              'Fertig. Die Seite zeigt jetzt deine Anmeldung und aktualisiert sich live, zum Beispiel sobald die Turnierleitung dich annimmt.',
            ] },
            { type: 'table', head: ['Du siehst', 'Bedeutung'], rows: [
              ['Du bist dabei!', 'Du bist angemeldet und kommst in den Spielplan.'],
              ['Wartet auf die Turnierleitung', 'Die Turnierleitung bestätigt jede Anmeldung und hat noch nicht entschieden.'],
              ['Deinem Team fehlen noch Spieler', 'Dein Team hat noch nicht genug Spieler. Schick deinen Mitspielenden den Teamlink.'],
              ['Deine Anmeldung wurde abgelehnt', 'Die Turnierleitung hat die Anmeldung nicht angenommen. Du kannst dich für dieses Turnier nicht erneut anmelden.'],
            ] },
            { type: 'p', text: 'Solange das Turnier nicht begonnen hat, kannst du den Teamnamen (oder deinen Gamertag) **bearbeiten** und dich **abmelden**. Sobald es *Live* ist, steht deine Anmeldung fest.' },
            { type: 'p', text: 'Auf der öffentlichen Seite siehst du *Du bist angemeldet als …* mit dem Knopf *Anmeldung verwalten*, und *Meine Turniere* zeigt deine Turniere unter **Ich spiele mit**.' },
          ],
        },
        {
          id: 'teams',
          title: 'Teams und Paare',
          blocks: [
            { type: 'steps', items: [
              'Der erste Spieler wählt **Team erstellen**, gibt den Teamnamen ein und meldet sich an.',
              'Er erhält einen **Teamlink** mit QR-Code und schickt ihn seinen Mitspielenden.',
              'Alle Mitspielenden öffnen den Teamlink, melden sich mit **eigenem Konto** an und drücken *Beitreten*.',
              'Das Team ist vollständig, sobald es genug Spieler hat (Paar: 2; Team: das Minimum der Turnierleitung).',
            ] },
            { type: 'list', items: [
              'Mit **Teams mit freien Plätzen zeigen** können Spieler auf der Anmeldeseite auch ein Team aus einer Liste wählen, statt den Teamlink zu brauchen.',
              'Ein Team nimmt nie mehr Spieler als das Maximum auf. Jeder Spieler kann pro Turnier nur in einer Anmeldung sein.',
              'Spieler können ihr Team verlassen, bevor das Turnier beginnt. Verlässt der letzte Spieler das Team, wird es gelöscht.',
            ] },
            { type: 'p', text: 'Als Turnierleitung öffnest du im Tab *Teilnehmende* das Spielermenü neben einem Team, um den Teamlink zu kopieren, einen Spieler in ein anderes Team mit freiem Platz zu **verschieben** oder einen Spieler zu **entfernen**. Wird der letzte Spieler entfernt, wird das Team gelöscht.' },
          ],
        },
        {
          id: 'approval',
          title: 'Anmeldungen bestätigen',
          blocks: [
            { type: 'p', text: 'Ist **Jede Anmeldung bestätigen** eingeschaltet, warten neue Anmeldungen auf dich. Sie erscheinen im Tab *Teilnehmende* unter **Warten auf Bestätigung**, und der Tab zeigt eine Markierung wie *+2*.' },
            { type: 'list', items: [
              '**Annehmen**: Die Anmeldung ist bestätigt und auf der öffentlichen Seite sichtbar.',
              '**Ablehnen**: Die Anmeldung wird abgelehnt. Abgelehnte Spieler können sich nicht erneut anmelden; mit *Zurück auf wartend* machst du es rückgängig, oder du löschst die Anmeldung, damit sie es nochmals versuchen können.',
              'Wartende und abgelehnte Anmeldungen sehen nur du und die Spieler dieser Anmeldung.',
            ] },
            { type: 'warn', text: 'Spielpläne verwenden nur Anmeldungen, die **bestätigt und vollständig** sind. Wartende Anmeldungen und Teams mit zu wenig Spielern werden ausgelassen; der Tab *Spielplan* zeigt dir, wie viele.' },
            { type: 'soon', text: 'Einladungen per E-Mail, Anmeldung mit Google oder Apple und Check-in am Spieltag folgen bald.' },
          ],
        },
      ],
    },
    {
      id: 'formats',
      title: 'Turnierformate',
      icon: 'sitemap',
      sections: [
        {
          id: 'choose-format',
          title: 'Welches Format soll ich wählen?',
          blocks: [
            { type: 'table', head: ['Situation', 'Gute Wahl'], rows: [
              ['Jeder soll gegen jeden spielen, genug Zeit', 'Liga / Gruppen (eine Gruppe)'],
              ['Viele Teilnehmende, wenig Zeit, trotzdem faire Rangliste', 'Gruppen (mehrere Gruppen)'],
              ['Wenig Zeit, klarer Sieger, spannende Finals', 'K.-o.-System'],
              ['Viele Spieler, wenige Runden, faire Rangliste (Schach, Kartenspiele, E-Sport)', 'Schweizer System'],
              ['Geselliger Padel-, Beachvolleyball- oder Doppelabend, Einzelwertung', 'Americano'],
              ['Wie Americano, aber mit ausgeglichenen Spielen im Laufe des Abends', 'Mexicano'],
            ] },
            { type: 'p', text: 'Welche Formate angeboten werden, hängt von der Sportart ab; das üblichste ist vorausgewählt.' },
          ],
        },
        {
          id: 'round-robin',
          title: 'Liga / Gruppen (jeder gegen jeden)',
          blocks: [
            { type: 'p', text: 'Alle spielen gegen alle anderen ihrer Gruppe. Die Tabelle bestimmt die Rangliste.' },
            { type: 'p', text: '**Optionen**' },
            { type: 'list', items: [
              '**Anzahl Gruppen**: 1 = eine Liga. Bei mehreren Gruppen werden die Teilnehmenden per **Schlangen-Auslosung** nach Setzliste verteilt, damit die Stärksten in verschiedenen Gruppen sind.',
              '**Durchgänge**: wie oft sich alle treffen (1–4). Bei 2 Durchgängen werden Heim und Auswärts im zweiten getauscht.',
              '**Qualifizierte pro Gruppe**: Die besten N jeder Gruppe werden in der Tabelle mit einem Punkt markiert.',
            ] },
            { type: 'example', title: 'Schlangen-Auslosung: 8 Teilnehmende, 2 Gruppen', lines: [
              'Gruppe A: Gesetzte 1, 4, 5, 8',
              'Gruppe B: Gesetzte 2, 3, 6, 7',
            ] },
            { type: 'p', text: '**Wie viele Spiele?** Pro Gruppe und Durchgang: n × (n − 1) / 2 Spiele in n − 1 Runden (n Runden bei ungerader Anzahl; dann pausiert pro Runde jemand). 6 Teilnehmende = 15 Spiele in 5 Runden; 10 Teilnehmende = 45 Spiele in 9 Runden.' },
            { type: 'p', text: 'Niemand spielt zweimal in derselben Runde, und Heim- und Auswärtsspiele sind ausgeglichen.' },
          ],
        },
        {
          id: 'knockout',
          title: 'K.-o.-System',
          blocks: [
            { type: 'p', text: 'Wer verliert, scheidet aus; der Sieger jedes Spiels kommt weiter bis zum Final.' },
            { type: 'list', items: [
              'Der Turnierbaum ist **gesetzt**: Nr. 1 spielt gegen den Schwächsten, und Nr. 1 und Nr. 2 können sich erst im Final treffen.',
              'Ist die Anzahl nicht 4, 8, 16, 32, ... erhalten die **Topgesetzten ein Freilos** und starten in Runde 2. Freilos-Spiele werden automatisch abgeschlossen.',
              'Option **Spiel um Platz 3**: Die beiden Halbfinal-Verlierer spielen gegeneinander.',
              'Sieger (und Halbfinal-Verlierer für Platz 3) **rücken automatisch ins nächste Spiel vor**.',
              'Es gibt kein Unentschieden: Bei Gleichstand wählst du den Sieger (Penaltyschiessen, Verlängerung, ...).',
            ] },
            { type: 'example', title: '6 Teilnehmende', lines: [
              'Turnierbaum mit 8 → Gesetzte 1 und 2 erhalten ein Freilos',
              'Runde 1: 4 gegen 5, 3 gegen 6',
              'Halbfinals: 1 gegen Sieger 4/5, 2 gegen Sieger 3/6',
              'Final (+ optional Spiel um Platz 3)',
            ] },
            { type: 'p', text: 'Die Runden werden automatisch benannt: … Viertelfinal, Halbfinal, Final.' },
          ],
        },
        {
          id: 'double-elimination',
          title: 'Doppel-K.-o.',
          blocks: [
            { type: 'soon', text: 'Doppel-K.-o. (ausgeschieden erst nach zwei Niederlagen; Gewinner- und Verliererrunde) kommt bald. Es ist schon aufgeführt, aber noch nicht wählbar.' },
          ],
        },
        {
          id: 'swiss',
          title: 'Schweizer System',
          blocks: [
            { type: 'p', text: 'Eine feste Anzahl Runden, in denen Spieler mit ähnlichem Punktestand aufeinandertreffen, ohne dass jemand ausscheidet. Ergibt eine faire Rangliste mit viel weniger Spielen als eine ganze Liga; Standard im Schach.' },
            { type: 'list', items: [
              '**Runde 1** paart Nachbarn in der Setzliste: 1 gegen 2, 3 gegen 4, ...',
              'Wenn **alle Spiele der Runde beendet** sind, im Tab *Spielplan* **Nächste Runde auslosen** drücken. Die nächste Runde paart Spieler, die in der aktuellen Tabelle nebeneinander stehen, und **nie zweimal dasselbe Paar**.',
              'Bei ungerader Anzahl pausiert der tiefstplatzierte Spieler, der noch kein Freilos hatte.',
              'Die **Anzahl Runden** beim Erstellen der Phase festlegen. Faustregel: log₂ der Spielerzahl, aufgerundet (8 Spieler → 3 Runden, 16 → 4, 30 → 5).',
            ] },
            { type: 'warn', text: 'Ein Freilos gibt derzeit keine Punkte. Wenn deine Regeln dafür einen Punkt vergeben, rechne ihn in deiner Schlusswertung selbst dazu.' },
          ],
        },
        {
          id: 'americano',
          title: 'Americano (Padel und Doppel)',
          blocks: [
            { type: 'p', text: 'Ein geselliges Doppelformat mit **Einzelwertung**. Spieler einzeln erfassen (Art *Spieler/in*). Jede Runde wechseln die Partner, sodass **jeder genau einmal mit jedem anderen** zusammenspielt.' },
            { type: 'list', items: [
              'Braucht ein **Vielfaches von 4 Spielern**: 4, 8, 12, 16, ...',
              'Bei n Spielern: n − 1 Runden, n / 4 Spiele (Courts) pro Runde, und alle spielen jede Runde.',
              'Jedes Spiel geht auf eine vereinbarte Punktzahl (oft 16, 21 oder 24). Die Punkte beider Paare eintragen; ein Unentschieden (z. B. 12–12) ist erlaubt.',
              '**Rangliste**: Total der erzielten Punkte pro Spieler (beide Partner erhalten die Punkte des Paares), dann Punktdifferenz, dann Siege.',
            ] },
            { type: 'example', title: '8 Spieler', lines: [
              '7 Runden × 2 Courts = 14 Spiele',
              'Jeder spielt 7 Spiele mit 7 verschiedenen Partnern',
            ] },
          ],
        },
        {
          id: 'mexicano',
          title: 'Mexicano (Padel und Doppel)',
          blocks: [
            { type: 'p', text: 'Wie Americano (Einzelspieler, Punkte pro Spiel, Einzelwertung), aber jede Runde wird **aus der aktuellen Rangliste** ausgelost, damit die Spiele ausgeglichen bleiben.' },
            { type: 'list', items: [
              'Braucht ein **Vielfaches von 4 Spielern**.',
              'Die Spieler werden nach Rangliste in Vierergruppen eingeteilt: 1–4 auf Court 1, 5–8 auf Court 2, ... Auf jedem Court spielen **Nr. 1 + Nr. 4 gegen Nr. 2 + Nr. 3**.',
              'Runde 1 verwendet die Setzliste. Für einen zufälligen Start die Setzliste zuerst mischen.',
              'Ist die Runde beendet, **Nächste Runde auslosen** drücken. Die Anzahl Runden beim Erstellen der Phase festlegen.',
            ] },
          ],
        },
      ],
    },
    {
      id: 'rules',
      title: 'Sportarten, Wertung und Tabellen',
      icon: 'trophy',
      sections: [
        {
          id: 'sports',
          title: 'Unterstützte Sportarten',
          blocks: [
            { type: 'p', text: 'Jede Sportart bringt Standardwerte mit. Die Punkte lassen sich beim Erstellen ändern; der Rest folgt der Sportart.' },
            { type: 'generated', name: 'sports' },
            { type: 'p', text: 'Deine Sportart fehlt? Wähle **Andere**: Sie bietet alle Formate, wertet mit Zahlen und erlaubt Unentschieden.' },
          ],
        },
        {
          id: 'scoring-kinds',
          title: 'Wie Resultate ausgewertet werden',
          blocks: [
            { type: 'list', items: [
              '**Resultat**: Die höhere Zahl gewinnt; Gleichstand ist ein Unentschieden, falls die Sportart das erlaubt. Tore, Punkte, Legs oder Maps zählen in der Tabelle als "erzielt".',
              '**Sätze**: Einen Satz gewinnt, wer mehr Games hat; ein Satz mit gleich vielen Games wird ignoriert. Das Spiel gewinnt, wer zuerst die Mehrheit der Sätze hat (2 bei Best of 3). In der Tabelle zählen Sätze als "erzielt" und "erhalten".',
              '**Sieg / Remis / Niederlage**: Nur der Ausgang zählt (Schach: 1 Punkt für einen Sieg, ½ für ein Remis).',
            ] },
            { type: 'p', text: 'Americano und Mexicano verwenden immer Punkte pro Spiel, unabhängig von der Sportart.' },
          ],
        },
        {
          id: 'standings',
          title: 'Die Tabelle lesen',
          blocks: [
            { type: 'table', head: ['Spalte', 'Bedeutung'], rows: [
              ['#', 'Rang. Wer bei allen Kriterien gleich ist, teilt sich den Rang (1, 2, 2, 4).'],
              ['Sp', 'Gespielte Spiele (nur beendete).'],
              ['S / U / N', 'Siege, Unentschieden, Niederlagen.'],
              ['Tore', 'Erzielt : erhalten (auf kleinen Bildschirmen ausgeblendet).'],
              ['+/-', 'Differenz.'],
              ['Pkt', 'Punkte.'],
            ] },
            { type: 'p', text: 'Americano und Mexicano zeigen stattdessen *Sp*, *S* und **Punkte** (Total erzielter Punkte). Nur Spiele mit **Endresultat** zählen; Live-Stände nicht.' },
          ],
        },
        {
          id: 'tiebreakers',
          title: 'Kriterien bei Punktgleichheit',
          blocks: [
            { type: 'p', text: 'Sind Teilnehmende punktgleich, werden die Kriterien der Sportart der Reihe nach angewendet, bis sie getrennt sind:' },
            { type: 'generated', name: 'tiebreakers' },
            { type: 'example', title: 'Beispiel Direktvergleich (Fussball)', lines: [
              'A und B haben beide 4 Punkte; A hat die bessere Tordifferenz.',
              'B hat das Direktduell gegen A gewonnen → B steht vor A, weil der Direktvergleich vor der Differenz kommt.',
            ] },
          ],
        },
      ],
    },
    {
      id: 'live',
      title: 'Live und Teilen',
      icon: 'broadcast',
      sections: [
        {
          id: 'realtime',
          title: 'So funktioniert "live"',
          blocks: [
            { type: 'p', text: 'Jede offene Tournue-Seite ist mit dem Turnier verbunden. Speichert jemand ein Resultat, fügt Teilnehmende hinzu oder erstellt eine Phase, **aktualisiert sich jede offene Seite innert einer Sekunde**: Handys, der Grossbildschirm und andere Organisatoren.' },
            { type: 'list', items: [
              'Das Abzeichen **Live** zeigt, dass die Seite verbunden ist. *Verbinde…* heisst, sie verbindet sich neu (z. B. nachdem das Handy im Ruhezustand war); Verpasstes wird automatisch nachgeladen.',
              '**"12 schauen zu"** ist die Anzahl Seiten, die gerade bei diesem Turnier offen sind, Organisatoren inklusive.',
              'Mehrere Organisatoren können gleichzeitig auf verschiedenen Geräten Resultate eintragen.',
            ] },
          ],
        },
        {
          id: 'share',
          title: 'Mit Spielern und Fans teilen',
          blocks: [
            { type: 'p', text: 'Im Tab **Teilen** findest du den öffentlichen Link, einen **QR-Code**, einen Kopierknopf und Knöpfe, um die Live-Seite und den Grossbildschirm zu öffnen.' },
            { type: 'tip', text: 'Drucke den QR-Code aus und hänge ihn beim Eingang oder an jedem Court auf. Fans scannen ihn und verfolgen jedes Resultat, ohne etwas zu installieren.' },
          ],
        },
        {
          id: 'public-page',
          title: 'Die öffentliche Live-Seite',
          blocks: [
            { type: 'p', text: 'Was Spieler und Fans sehen (ohne Konto):' },
            { type: 'list', items: [
              'Name, Sportart, Ort, Beginn und Beschreibung.',
              '**Jetzt live**: alle laufenden Spiele.',
              'Ein Tab pro Phase mit **Tabellen** pro Gruppe und allen **Spielen nach Runde**, oder dem **Turnierbaum** beim K.-o. Die neueste Phase öffnet zuerst.',
            ] },
          ],
        },
        {
          id: 'big-screen',
          title: 'Grossbildschirm-Modus',
          blocks: [
            { type: 'p', text: 'Für einen TV oder Beamer vor Ort: **Teilen → Grossbildschirm** öffnen oder **/screen** an den öffentlichen Link anhängen.' },
            { type: 'list', items: [
              'Zeigt die Phase, die gerade gespielt wird (die erste mit ungespielten Spielen).',
              'Liga und Gruppen: **Tabellen** neben **Als Nächstes** (laufende Spiele zuerst) und den **letzten Resultaten**.',
              'K.-o.: der ganze **Turnierbaum**.',
              'Ein **QR-Code** in der Ecke, damit das Publikum auf dem Handy mitverfolgen kann. Ist die Anmeldung für alle offen, wird daraus *Scannen & anmelden*.',
              'Aktualisiert sich selbst; während des Events musst du nichts anfassen.',
            ] },
            { type: 'tip', text: 'Drücke F11 (oder nutze den Vollbildmodus des Browsers), um die Browserleisten auszublenden.' },
          ],
        },
        {
          id: 'online',
          title: 'Online-Turniere (EA FC, E-Sport, Schach)',
          blocks: [
            { type: 'p', text: 'Beim Erstellen **Online** wählen und die Plattform eingeben (z. B. PS5, Xbox, PC, Discord). Den Link mit den Spielern teilen; sie melden dir ihre Resultate und du trägst sie ein.' },
            { type: 'soon', text: 'Dass Spieler ihre Resultate selbst melden und der Gegner bestätigt, kommt bald.' },
          ],
        },
      ],
    },
    {
      id: 'more',
      title: 'Einstellungen und FAQ',
      icon: 'help',
      sections: [
        {
          id: 'language-theme',
          title: 'Sprache und Design',
          blocks: [
            { type: 'p', text: 'Wähle die Sprache (English, Deutsch, Português) und das Design (*System*, *Hell* oder *Dunkel*). *System* folgt der Einstellung deines Geräts. Beides wird auf deinem Gerät gespeichert.' },
            { type: 'list', items: [
              '**Angemeldet**: Klicke auf dein Profilbild (oben rechts) und öffne *Design* oder *Sprache*.',
              '**Nicht angemeldet**: Am Computer findest du **Sonne/Mond** (Design) und die **Weltkugel** (Sprache) in der oberen Leiste; auf dem Handy öffnest du das Menü (☰).',
            ] },
          ],
        },
        {
          id: 'faq',
          title: 'Häufige Fragen',
          blocks: [
            { type: 'table', head: ['Frage', 'Antwort'], rows: [
              ['Ich habe eine ungerade Anzahl Teilnehmende.', 'Liga und Schweizer System: Pro Runde pausiert jemand. K.-o.: Die Topgesetzten erhalten Freilose. Americano und Mexicano brauchen ein Vielfaches von 4; nimm einen Ersatz dazu oder wähle ein anderes Format.'],
              ['Ein Spieler ist zu spät gekommen.', 'Unter *Teilnehmende* hinzufügen, dann die Phase löschen und neu erstellen. Dabei werden ihre Resultate gelöscht, also bevor Resultate eingetragen sind.'],
              ['Ein Team zieht sich während der Liga zurück.', 'Seine restlichen Spiele als Niederlagen mit eurem üblichen Forfait-Resultat eintragen (z. B. 0–3) oder ungespielt lassen.'],
              ['Kann ich zuerst Gruppen und dann K.-o. spielen?', 'Du kannst mehrere Phasen erstellen, aber ein K.-o. aus den Gruppen-Qualifizierten ist noch nicht automatisch (kommt bald).'],
              ['Kann ich Spielzeiten und Courts festlegen?', 'Noch nicht; ein automatischer Spielplan mit Courts und Anspielzeiten kommt bald.'],
              ['Kann ich Name oder Regeln nach dem Erstellen ändern?', 'In der App noch nicht. Erstelle ein neues Turnier, wenn etwas Wichtiges falsch ist.'],
              ['Funktioniert es offline?', 'Zum Speichern von Resultaten brauchst du Internet. Nach einem Verbindungsunterbruch verbindet sich die Seite neu und holt alles automatisch nach.'],
              ['Brauchen Zuschauende ein Konto oder eine App?', 'Nein. Ein Browser und der Link (oder QR-Code) genügen.'],
              ['Können sich Spieler selbst anmelden?', 'Ja. Wähle im Tab *Anmeldung* *Nur mit Einladung* oder *Offen*, öffne die Anmeldung und teile den Anmeldelink. Siehe *Spieler und Anmeldung*.'],
            ] },
          ],
        },
        {
          id: 'coming-soon',
          title: 'Bald verfügbar',
          blocks: [
            { type: 'list', items: [
              'K.-o.-Phase aus Gruppen-Qualifizierten',
              'Doppel-K.-o.',
              'Automatischer Spielplan mit Courts / Plätzen und Zeiten',
              'Admins und Schiedsrichter einladen',
              'Check-in für Teilnehmende am Spieltag',
              'Einladungen per E-Mail und Anmeldung mit Google / Apple',
              'Spieler melden ihre Resultate selbst (Online-Turniere)',
              'Turnierdetails und Regeln nach dem Erstellen bearbeiten',
              'Öffentliches Turnierverzeichnis, Logo und Farben des Veranstalters',
              'Benachrichtigungen ("dein Spiel ist als Nächstes auf Court 3")',
            ] },
          ],
        },
      ],
    },
  ],
}

export default de
