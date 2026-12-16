import { useEffect } from 'react'
import VideoPlayer from '../../components/VideoPlayer/VideoPlayer'
import './Modal.css'
import { AiOutlineCloseCircle } from 'react-icons/ai'

const Modal = ({ video = [], videoKey = '', title = 'Watch Video', setOpenModal }) => {
  const trailerKeys = (video || []).filter((ele) => ele?.type === 'Trailer').map((ele) => ele?.key)
  const fallbackKey = (video || []).find((ele) => ele?.key)?.key || ''
  const YTkey = videoKey || trailerKeys[trailerKeys.length - 1] || fallbackKey

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpenModal(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [setOpenModal])

  if (!YTkey) return null

  return (
    <div className='modalWrap' onClick={() => setOpenModal(false)}>
      <div className='modalContainer' onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <AiOutlineCloseCircle className='close-btn' onClick={() => setOpenModal(false)} />
        <VideoPlayer YTkey={YTkey} />
      </div>
    </div>
  )
}

export default Modal
