import { Link, useParams } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import FeedbackForm from '../components/FeedbackForm';
import Icon from '../components/Icon';
import useCollection from '../hooks/useCollection';
import { getBooths, getExhibitors, getExpos } from '../api/client';
import { booths as mockBooths, exhibitors as mockExhibitors, expos as mockExpos, findById } from '../data';

export default function ExhibitorProfile() {
  const { exhibitorId } = useParams();
  const exhibitors = useCollection(getExhibitors, mockExhibitors);
  const expos = useCollection(getExpos, mockExpos);
  const boothList = useCollection(getBooths, mockBooths);
  const exhibitor = findById(exhibitors, exhibitorId);

  if (!exhibitor) {
    return (
      <div className="page">
        <div className="wrap">
          <PageHeader
            kicker="Exhibitors"
            title="This exhibitor is not listed."
            lede="The stand may have been removed from the public directory."
          />
          <Link className="btn btn-primary" to="/exhibitors">Back to exhibitors</Link>
        </div>
      </div>
    );
  }

  const expo = findById(expos, exhibitor.expoId);
  const booth = boothList.find((item) => item.expoId === exhibitor.expoId && item.id === exhibitor.boothId);

  return (
    <div className="page">
      <div className="wrap">
        <PageHeader kicker={exhibitor.category} title={exhibitor.name} lede={exhibitor.tagline}>
          <p className="meta-line">
            <Icon icon={MapPin} size={16} />
            <span className="mono">Booth {exhibitor.boothId}</span>
            {booth?.hall ? ` · ${booth.hall}` : ''}
            {expo ? ` · ${expo.city}` : ''}
          </p>
          <div className="hero-actions">
            {expo ? (
              <Link className="btn btn-primary" to={`/expos/${expo.id}?booth=${exhibitor.boothId}#floor`}>
                Show on the floor plan
              </Link>
            ) : null}
            <Link className="btn btn-ghost" to="/exhibitors">All exhibitors</Link>
          </div>
        </PageHeader>

        <div className="split profile-grid">
          <div className="stack">
            <article className="card prose-card">
              <h2>About the stand</h2>
              <p>{exhibitor.description}</p>
              {exhibitor.products?.length ? (
                <>
                  <h3>Products</h3>
                  <ul className="product-list">
                    {exhibitor.products.map((product) => <li key={product}>{product}</li>)}
                  </ul>
                </>
              ) : null}
            </article>
            <article className="card info-card">
              <h2>Contact</h2>
              {exhibitor.email ? (
                <p className="meta-line">
                  <Icon icon={Mail} size={16} />
                  <a className="link" href={`mailto:${exhibitor.email}`}>{exhibitor.email}</a>
                </p>
              ) : null}
              {exhibitor.phone ? (
                <p className="meta-line">
                  <Icon icon={Phone} size={16} />
                  <a className="link" href={`tel:${exhibitor.phone.replace(/\s/g, '')}`}>{exhibitor.phone}</a>
                </p>
              ) : null}
              {exhibitor.website ? (
                <p>
                  <a className="link" href={exhibitor.website} target="_blank" rel="noreferrer">Website</a>
                </p>
              ) : null}
              {expo ? (
                <p className="hint">
                  Exhibiting at <Link to={`/expos/${expo.id}`}>{expo.title}</Link>
                  {expo.theme ? ` · ${expo.theme}` : ''}
                </p>
              ) : null}
            </article>
          </div>
          <FeedbackForm
            key={exhibitor.id}
            id="contact-exhibitor"
            kind="exhibitor"
            expoId={exhibitor.expoId}
            exhibitorId={exhibitor.id}
            title={`Contact ${exhibitor.name}`}
            intro="This note is delivered through the EventSphere desk, with the booth id attached."
            subjectDefault={`Question for ${exhibitor.name} (${exhibitor.boothId})`}
          />
        </div>
      </div>
    </div>
  );
}
