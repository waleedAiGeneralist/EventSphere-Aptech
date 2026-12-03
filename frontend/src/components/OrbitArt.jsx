export default function OrbitArt() {
  return (
    <svg className="orbit-art" viewBox="0 0 400 400" aria-hidden="true">
      <circle cx="200" cy="200" r="158" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
      <circle cx="200" cy="200" r="112" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
      <circle cx="200" cy="200" r="64" fill="#4F43E0" />
      <circle cx="200" cy="200" r="16" fill="none" stroke="#FF6B4A" strokeWidth="3" />
      <g className="orbit-spin">
        <g transform="rotate(-18 200 200)">
          <ellipse cx="200" cy="200" rx="176" ry="70" fill="none" stroke="#FF6B4A" strokeWidth="2" />
          <circle cx="376" cy="200" r="7" fill="#FF6B4A" />
        </g>
      </g>
      <g className="orbit-spin reverse">
        <g transform="rotate(32 200 200)">
          <ellipse cx="200" cy="200" rx="136" ry="48" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.5" />
          <circle cx="336" cy="200" r="5" fill="#ffffff" />
        </g>
      </g>
    </svg>
  );
}
