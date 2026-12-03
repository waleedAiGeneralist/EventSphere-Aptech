import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import Icon from './Icon';

const ICONS = {
  success: CircleCheck,
  error: CircleAlert,
  warning: CircleAlert,
  info: Info,
};

export default function Notice({ tone = 'info', children }) {
  const Glyph = ICONS[tone] || Info;
  return (
    <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon icon={Glyph} />
      <div>{children}</div>
    </div>
  );
}
