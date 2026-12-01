import { useMemo, useState } from 'react';
import SmartLink from '../common/SmartLink';
import { getModelEmbed } from '../../utils/media';
import { TEAM_PLACES, teamDocumentation } from '../../utils/digitalDocumentation';
import { t, tn } from '../../i18n';

/** One model: a thumbnail that becomes the Sketchfab viewer only when the visitor asks for it. */
function TeamModel({ resource, sites }) {
  const [open, setOpen] = useState(false);
  const embed = getModelEmbed(resource.url);
  return (
    <li className="hb-team-models__item">
      <div className="hb-team-models__media">
        {open && embed?.type === 'iframe' ? (
          <iframe src={`${embed.src}?autostart=1`} title={t('3D model of {name}', { name: resource.title })}
            allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-popups" />
        ) : (
          <button type="button" className="hb-team-models__open" onClick={() => setOpen(true)}>
            {resource.thumbnail
              ? <img src={resource.thumbnail.url} width={resource.thumbnail.width} height={resource.thumbnail.height} alt="" loading="lazy" decoding="async" />
              : <span className="hb-team-models__placeholder" aria-hidden="true">3D</span>}
            <span className="hb-team-models__cta">{t('View in 3D')}<span className="sr-only">: {resource.title}</span></span>
          </button>
        )}
      </div>
      <div className="hb-team-models__body">
        <h4>{resource.title}</h4>
        <p className="hb-team-models__meta">{[t(resource.methodLabel), resource.year].filter(Boolean).join(' · ')}</p>
        {resource.depicts && <p>{resource.depicts}</p>}
        <p className="hb-team-models__links">
          {sites.map((site) => <SmartLink key={site.id} className="hb-link" href={`${site.href}#model`}>{site.name}</SmartLink>)}
          <a className="hb-link" href={resource.url} target="_blank" rel="noopener noreferrer">
            {t('Open on Sketchfab')}<span className="sr-only"> ({t('opens in a new tab')})</span>
          </a>
        </p>
        <p className="hb-team-models__credit">{[resource.credit, resource.license].filter(Boolean).join(' · ')}</p>
      </div>
    </li>
  );
}

/** All 3D models published by the project's own team, grouped by place. */
export default function TeamModels({ sites }) {
  const models = useMemo(() => teamDocumentation(), []);
  const byId = useMemo(() => new Map(sites.map((site) => [site.id, site])), [sites]);
  if (!models.length) return null;
  const groups = TEAM_PLACES
    .map(([key, title]) => ({ key, title, items: models.filter((model) => model.place === key) }))
    .filter((group) => group.items.length);
  return (
    <section className="hb-project__section hb-team-models" aria-labelledby="work-models">
      <h2 id="work-models" className="hb-section-title">{t('3D documentation by our team')}</h2>
      <p className="hb-project__text">
        {tn('{n} model recorded by the History in Cards team with photogrammetry, LiDAR and drone surveys. Open any model to explore it in 3D; models of a site in the archive link to its card.',
          '{n} models recorded by the History in Cards team with photogrammetry, LiDAR and drone surveys. Open any model to explore it in 3D; models of a site in the archive link to its card.', models.length)}
      </p>
      <nav className="hb-team-models__toc" aria-label={t('Model groups')}>
        {groups.map((group) => <a key={group.key} className="hb-link" href={`#models-${group.key}`}>{t(group.title)} ({group.items.length})</a>)}
      </nav>
      {groups.map((group) => (
        <section key={group.key} id={`models-${group.key}`} className="hb-team-models__group" aria-labelledby={`models-${group.key}-title`}>
          <h3 id={`models-${group.key}-title`}>{t(group.title)} <span>{tn('{n} model', '{n} models', group.items.length)}</span></h3>
          <ul className="hb-team-models__grid">
            {group.items.map((model) => (
              <TeamModel key={model.url} resource={model}
                sites={model.siteIds.map((id) => byId.get(id)).filter(Boolean)} />
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
