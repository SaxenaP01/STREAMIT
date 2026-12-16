import { useEffect, useState } from 'react'
import './Header.css'
import mainLogo from '../../assets/icons/logo.png'
import { Link, NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import SearchBox from '../SearchBox/SearchBox'
import { FiSearch } from 'react-icons/fi'
import { AiOutlineCloseCircle } from 'react-icons/ai'

const Header = () => {
  const [active, setActive] = useState(false)
  const [searchShow, setSearchShow] = useState(false)
  const watchlistCount = useSelector((store) => store.home.watchlist.length)

  const handleScroll = () => {
    setActive(window.scrollY >= 80)
  }

  useEffect(() => {
    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <div className={active ? 'header active' : 'header'}>
      <nav className='mainContainer'>
        <div className="left-block">
          <span className="logo">
            <Link to='/'><img src={mainLogo} alt="Logo" /></Link>
          </span>
          <ul className='navbar'>
            <li><NavLink to='/movie'>Movies</NavLink></li>
            <li><NavLink to='/tv'>TV</NavLink></li>
            <li><NavLink to='/free-movies'>Free Movies</NavLink></li>
            <li>
              <NavLink to='/watchlist' className='watchlistNavLink'>
                Watchlist
                {watchlistCount > 0 && <span className='watchlistBadge'>{watchlistCount}</span>}
              </NavLink>
            </li>
          </ul>
        </div>
        <div className="right-block">
          <span className='searchBlock' onClick={() => setSearchShow(!searchShow)}>
            {!searchShow ? <FiSearch /> : <AiOutlineCloseCircle />}
          </span>
          {searchShow && <SearchBox setSearchShow={setSearchShow} />}
        </div>
      </nav>
    </div>
  )
}

export default Header