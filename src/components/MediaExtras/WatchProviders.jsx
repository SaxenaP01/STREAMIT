import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import './MediaExtras.css'

const ProviderRow = ({ label, list = [], imgBaseUrl }) => {
  if (!list || list.length === 0) return null

  return (
    <div className="providerGroup">
      <span className="providerGroupLabel">{label}</span>
      <div className="providerLogos">
        {list.map((provider) => (
          <div className="providerItem" key={provider.provider_id} title={provider.provider_name}>
            {provider.logo_path && (
              <img src={imgBaseUrl + provider.logo_path} alt={provider.provider_name} />
            )}
            <span>{provider.provider_name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const WatchProviders = ({ providers = {} }) => {
  const imgBaseUrl = useSelector((store) => store.home.url)
  const regionKeys = Object.keys(providers || {})
  const defaultRegion = regionKeys.includes('IN')
    ? 'IN'
    : regionKeys.includes('US')
    ? 'US'
    : regionKeys[0] || ''
  const [region, setRegion] = useState(defaultRegion)

  useEffect(() => {
    setRegion(defaultRegion)
  }, [defaultRegion])

  if (regionKeys.length === 0) return null
  const activeData = providers[region] || {}
  const hasAny =
    (activeData.flatrate && activeData.flatrate.length > 0) ||
    (activeData.free && activeData.free.length > 0) ||
    (activeData.ads && activeData.ads.length > 0) ||
    (activeData.rent && activeData.rent.length > 0) ||
    (activeData.buy && activeData.buy.length > 0)

  if (!hasAny) return null

  return (
    <div className="smallContainer extrasSection">
      <div className="extrasHeaderRow">
        <h3 className="mainTitle">Where to Watch</h3>
        <div className="providerControls">
          <select
            className="regionSelect"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            aria-label="Select region"
          >
            {regionKeys.map((code) => (
              <option key={code} value={code}>
                Region: {code}
              </option>
            ))}
          </select>
          {activeData.link && (
            <a
              href={activeData.link}
              target="_blank"
              rel="noreferrer"
              className="justWatchLink"
            >
              TMDB / JustWatch →
            </a>
          )}
        </div>
      </div>

      <div className="providersBox">
        <ProviderRow label="Stream" list={activeData.flatrate} imgBaseUrl={imgBaseUrl} />
        <ProviderRow label="Free / Ads" list={[...(activeData.free || []), ...(activeData.ads || [])]} imgBaseUrl={imgBaseUrl} />
        <ProviderRow label="Rent" list={activeData.rent} imgBaseUrl={imgBaseUrl} />
        <ProviderRow label="Buy" list={activeData.buy} imgBaseUrl={imgBaseUrl} />
      </div>
    </div>
  )
}

export default WatchProviders
