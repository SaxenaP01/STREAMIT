import './Shimmer.css'

export const CardShimmer = () => {
  return (
    <div className="cardShimmer-wrap">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div className="shimmer-cards" key={idx}>
          <div className="shimmer-card">
            <div className="shimmer-card-effect"></div>
            <div className="img"></div>
            <div className="title">
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export const ListShimmer = ({ count = 18, className = '' }) => {
  return (
    <div className={`cardShimmer-wrap listShimmer ${className}`.trim()}>
      {Array.from({ length: count }).map((_, idx) => (
        <div className="shimmer-cards" key={idx}>
          <div className="shimmer-card">
            <div className="shimmer-card-effect"></div>
            <div className="img"></div>
            <div className="title">
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export const HeroBannerShimmer = () => {
  return (
    <div className="hero-banner heroBanner-shimmer">
      <div className="backdrop-shimmer">
        <div className="shimmer-card-effect"></div>
      </div>
      <div className="opacity-layer"></div>
      <div className="mainContainer">
        <div className="banner-content hero-shimmer-content">
          <div className="hero-shimmer-title shimmer-line">
            <div className="shimmer-card-effect"></div>
          </div>
          <div className="hero-shimmer-text shimmer-line">
            <div className="shimmer-card-effect"></div>
          </div>
          <div className="hero-shimmer-text short shimmer-line">
            <div className="shimmer-card-effect"></div>
          </div>
          <div className="hero-shimmer-btn shimmer-line">
            <div className="shimmer-card-effect"></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const MovieDetailsShimmer = () => {
  return (
    <div className="movieDetailsWrap shimmer">
      <div className="left-block">
        <div className="imageShimmer" style={{ position: 'relative' }}>
          <div className="shimmer-card-effect"></div>
        </div>
      </div>
      <div className="right-block">
        <div className="line1 shimmer-line"><div className="shimmer-card-effect"></div></div>
        <div className="line2 shimmer-line"><div className="shimmer-card-effect"></div></div>
        <div className="line3 shimmer-line"><div className="shimmer-card-effect"></div></div>
        <div className="line4 shimmer-line"><div className="shimmer-card-effect"></div></div>
        <div className="line5 shimmer-line"><div className="shimmer-card-effect"></div></div>
        <div className="line6 shimmer-line"><div className="shimmer-card-effect"></div></div>
        <div className="line7 shimmer-line"><div className="shimmer-card-effect"></div></div>
        <div className="line8 shimmer-line"><div className="shimmer-card-effect"></div></div>
      </div>
    </div>
  )
}

export const CastShimmer = () => {
  return (
    <div className="cardShimmer-wrap castShimmer">
      {Array.from({ length: 5 }).map((_, idx) => (
        <div className="shimmer-cards" key={idx}>
          <div className="shimmer-card">
            <div className="shimmer-card-effect"></div>
            <div className="img"></div>
            <div className="title">
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export const VideosShimmer = () => {
  return (
    <div className="videoWrap videosShimmer">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div className="videoBox shimmer-video-box" key={idx}>
          <div className="thumbBox shimmer-video-thumb">
            <div className="shimmer-card-effect"></div>
          </div>
          <div className="shimmer-video-title shimmer-line">
            <div className="shimmer-card-effect"></div>
          </div>
        </div>
      ))}
    </div>
  )
}

export const MoviesCardShimmer = () => {
  return (
    <div className="shimmer-card">
      <div className="shimmer-card-effect"></div>
      <div className="img"></div>
      <div className="title">
        <span></span>
        <span></span>
      </div>
    </div>
  )
}