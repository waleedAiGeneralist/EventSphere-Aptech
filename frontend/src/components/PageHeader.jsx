import useTitle from '../lib/useTitle';

export default function PageHeader({ id, kicker, title, lede, children }) {
  useTitle(title);
  return (
    <header className="page-head" id={id}>
      {kicker ? <p className="kicker">{kicker}</p> : null}
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
      {children}
    </header>
  );
}
