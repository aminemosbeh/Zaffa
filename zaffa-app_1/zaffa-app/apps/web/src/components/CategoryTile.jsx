import { Link } from 'react-router-dom';
import { Illo, CAT_COLORS, grad, hexA } from '../lib/illustrations.jsx';

export default function CategoryTile({ c }) {
  const col = (CAT_COLORS[c.slug] || CAT_COLORS.salle)[0];
  const style = { '--cat': col, '--cat-soft': hexA(col, .12), '--cat-grad': grad(c.slug) };
  const feat = c.tier === 'FEATURED';
  return (
    <Link to={`/recherche?category=${c.slug}`} className={'cat' + (feat ? ' feat' : '')} style={style}>
      {feat && <span className="ftag">{c.slug === 'pack' ? 'Tout-compris' : 'Lune de miel'}</span>}
      <span className="med"><Illo id={c.slug} /></span>
      <span className="nm">{c.nameFr}</span>
      <span className="cnt">{c.vendorCount > 0 ? `${c.vendorCount} prestataire${c.vendorCount > 1 ? 's' : ''}` : 'Bientôt'}</span>
    </Link>
  );
}
