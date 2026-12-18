// Inngangen til spillet. Rekkefølgen her er den samme som i den gamle enkeltfilen:
// først stilene, så del 1 (montasjeplaten), så anlegget (del 2–8), og til slutt
// hjelpen og hurtigmenyen som bruker begge.
import './styles/del1.css';
import './styles/anlegg.css';
import './styles/anlegg-2.css';
import './styles/beroring.css';
import './styles/plateverktoy.css';
// Berøring må lastes før spillet, så den ser pekerhendelsene først.
import './felles/beroring';
import './del1';
import './anlegg';
// Angre må lastes etter delene, fordi den kobler seg på platene deres.
import './del1/angre';
import './anlegg/angre';
import './felles/hjelp';
import './felles/hurtigmeny';
import './felles/plateverktoy';
