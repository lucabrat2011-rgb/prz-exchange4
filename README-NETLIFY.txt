AGENDA ELECTRONICĂ + PANOU DE ADMIN

Fișiere:
  index.html        agenda (elev / părinte) — citește datele din /api/data
  admin.html        panoul de administrare (protejat cu parolă)
  data.json         datele inițiale (note, absențe, sarcini etc.)
  common.js         calcul medii, prezență, semestre
  netlify/functions/data.mjs   API-ul care salvează datele (Netlify Blobs)
  netlify.toml, package.json   configurare Netlify

IMPORTANT: Netlify Drop (drag & drop) NU poate rula funcții cu dependențe.
Pentru ca salvarea din admin să funcționeze, publică în unul din modurile:

Parola de admin este setată în netlify/functions/data.mjs (PAROLA_ADMIN). Pe site: la login scrii utilizator „admin” + parola, și ești dus în panou. Ține repo-ul PRIVAT.

A) GitHub (recomandat)
  1. Urcă tot folderul într-un repo GitHub.
  2. Netlify -> Add new site -> Import from Git -> alege repo-ul (fără comandă de build).

B) Netlify CLI
  npm i -g netlify-cli
  netlify login
  npm install
  netlify deploy --prod

Folosire:
  - Deschide https://SITE.netlify.app/admin.html, intră cu parola.
  - Fila „Note”: adaugă rapid o notă (disciplină + dată + notă) sau editează lista.
    Mediile semestriale și media generală se calculează automat.
    Semestrul se stabilește după dată: sept–dec = Sem. I, ian–august = Sem. II.
  - Fila „Absențe”: adaugă / schimbă statutul (motivată/nemotivată) / șterge.
    Prezența (%) se calculează din numărul de absențe și „Total lecții” (fila Elev).
  - Sarcini, Lecții înlocuite, Mesaje, Elev, Profesori — la fel.
  - Apasă „Salvează” (sau Ctrl+S). Agenda se actualizează imediat.
  - Fila „Date”: copie de siguranță (descarcă data.json) / import.

Dacă publici doar cu Netlify Drop: agenda funcționează din data.json, iar adminul
merge „fără server” — editezi, descarci data.json, îl înlocuiești în folder și republici.

Notă: autentificarea elevului rămâne demonstrativă (orice utilizator/parolă),
iar agenda arată datele unui singur elev. Doar adminul cere parolă reală.


APLICAȚIE INSTALABILĂ (PWA)
  Site-ul poate fi instalat ca aplicație (funcționează doar pe adresa https de Netlify):
  - Android/Chrome: apasă „⬇ Instalează” din antet, sau meniu ⋮ -> Instalează aplicația.
  - iPhone/iPad (Safari): Partajare -> Adaugă pe ecranul principal.
  - Calculator (Chrome/Edge): iconița de instalare din bara de adresă.
  După instalare se deschide ca o aplicație, cu iconiță proprie, și afișează ultimele date și fără internet.
