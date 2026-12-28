---
published: false
---

# Blog d’Enric Llonch

## Git i GitHub

- Treballa exclusivament a `enricll/enricll.github.io` per al blog. La base és `master`. Comprova l’URL de lectura i escriptura d’origin i l’estat local abans de fer canvis. No obris PR al repositori del tema.
- Fes servir Git local per als canvis i GitHub CLI per als PR, les comprovacions i les fusions. Passa sempre `--repo enricll/enricll.github.io` i crea els PR amb `--base master`. Evita els intents d’escriptura amb el connector de GitHub que ha retornat 403 i les operacions manuals repetitives al navegador.
- Reutilitza la sessió existent. En aquest equip, busca primer `github-tools/blog.cmd` al directori de treball de Codex o al pare de la còpia del blog. Si no hi és, comprova `gh` al PATH. Verifica amb `auth status --hostname github.com` i `repo view enricll/enricll.github.io --json nameWithOwner,defaultBranchRef,viewerPermission`. No mostris tokens ni copiïs credencials. Si falla, diagnostica l’error abans de tornar a autenticar.
- Respecta els canvis locals. Fes `git fetch origin master` i parteix d’`origin/master` en una branca de treball. Si cal, utilitza un worktree independent. Comprova el helper de credencials per a aquest repositori, sense modificar la configuració global.
- Valida amb Jekyll sense esborranys. Revisa el diff i afegeix només els fitxers necessaris. Exclou exemples ficticis, previsualitzacions, eines locals i secrets. Amb autorització, puja la branca, crea el PR i comprova la base, els fitxers i l’estat de les proves. Fusiona només si l’Enric ho ha autoritzat. Verifica el resultat a master i, quan correspongui, a GitHub Pages.
- Prioritza sortides breus i comprovacions específiques. No repeteixis operacions fallides sense haver canviat la causa. Demana confirmació abans de publicar, enviar o eliminar contingut si no hi ha autorització explícita per a aquella acció.
