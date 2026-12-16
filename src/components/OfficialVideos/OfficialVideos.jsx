import { useState } from 'react'
import { ReactComponent as PlayIcon } from '../../assets/icons/playicon.svg'
import './OfficialVideos.css'
import { VideosShimmer } from '../../Shimmer/Shimmer'
import Modal from '../Modal/Modal'

const OfficialVideos = ({ videos = [], isLoading = false }) => {
  const [activeVideo, setActiveVideo] = useState(null)
  const validVideos = (videos || []).filter((video) => video?.key)

  if (!isLoading && validVideos.length === 0) {
    return null
  }

  return (
    <div className='smallContainer'>
      <h3 className='mainTitle'>Official Videos</h3>
      {isLoading ? (
        <VideosShimmer />
      ) : (
        <div className="videoWrap">
          {validVideos.map((video, idx) => (
            <div
              className="videoBox"
              key={video?.id || video.key || idx}
              onClick={() => setActiveVideo(video)}
            >
              <div className="thumbBox">
                <img
                  src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                  alt={video?.name || 'Thumbnail'}
                />
                <div className="play-icon">
                  <PlayIcon />
                </div>
              </div>
              <p>{video?.name}</p>
            </div>
          ))}
        </div>
      )}

      {activeVideo && (
        <Modal
          videoKey={activeVideo.key}
          title={activeVideo.name || 'Watch Video'}
          setOpenModal={() => setActiveVideo(null)}
        />
      )}
    </div>
  )
}

export default OfficialVideos
