import logoImg from '../assets/logo.png';

/**
 * Custom FIND MY ITEMS logo image and wordmark.
 */
export default function BrandLogo({ size = 'md', showSubtitle = true }) {
  const isLarge = size === 'lg';

  return (
    <div className="brand-logo">
      <div className={`brand-logo-mark ${isLarge ? 'brand-logo-mark--lg' : ''}`}>
        <img
          src={logoImg}
          alt="FIND MY ITEMS logo"
          className={`brand-logo-img ${isLarge ? 'brand-logo-img--lg' : ''}`}
        />
      </div>

      <div className="brand-logo-text">
        <span className={`brand-logo-title ${isLarge ? 'brand-logo-title--lg' : ''}`}>
          FIND MY ITEMS
        </span>
        {showSubtitle && (
          <span className="brand-logo-subtitle">Personal Storage Tracker</span>
        )}
      </div>
    </div>
  );
}
