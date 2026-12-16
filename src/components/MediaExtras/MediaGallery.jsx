import { useState } from 'react'
import { useSelector } from 'react-redux'
import { AiOutlineCloseCircle } from 'react-icons/ai'
import './MediaExtras.css'

const MediaGallery = ({ backdrops = [] }) => {
  const imgBaseUrl = useSelector((store) => store.home.url)
  const [selectedImg, setSelectedImg] = useState(null)

  const gallery = (backdrops || []).slice(0, 8)
  if (!imgBaseUrl || gallery.length === 0) return null

  return (
    <div className="smallContainer extrasSection">
      <h3 className="mainTitle">Gallery</h3>
      <div className="galleryRow">
        {gallery.map((img, idx) => (
          <div
            className="galleryThumb"
            key={img.file_path || idx}
            onClick={() => setSelectedImg(imgBaseUrl + img.file_path)}
          >
            <img src={imgBaseUrl + img.file_path} alt={`Backdrop ${idx + 1}`} />
          </div>
        ))}
      </div>

      {selectedImg && (
        <div className="lightboxWrap" onClick={() => setSelectedImg(null)}>
          <div className="lightboxBox" onClick={(e) => e.stopPropagation()}>
            <AiOutlineCloseCircle
              className="lightboxClose"
              onClick={() => setSelectedImg(null)}
            />
            <img src={selectedImg} alt="Full size preview" />
          </div>
        </div>
      )}
    </div>
  )
}

export default MediaGallery
