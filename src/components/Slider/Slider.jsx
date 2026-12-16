import Slider from "react-slick";
import './Slider.css'
import { CardShimmer } from "../../Shimmer/Shimmer";
import MovieCard from "../MovieCard/MovieCard";
import {v4 as uuidv4} from 'uuid'

const MainSlider = ({ data = [], isLoading = false }) => {
  const items = (data || []).filter((ele) => Boolean(ele?.poster_path))

  const settings = {
    dots: false,
    infinite: items.length > 6,
    speed: 500,
    slidesToShow: 6,
    slidesToScroll: 2,
    responsive: [
      {
        breakpoint: 1440,
        settings: {
          slidesToShow: 5,
          infinite: items.length > 5,
        },
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 4,
          infinite: items.length > 4,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 3,
          infinite: items.length > 3,
        },
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 2,
          infinite: items.length > 2,
        },
      },
    ],
  };

  if (isLoading) {
    return <CardShimmer />;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <Slider {...settings}>
      {items.map((ele) => (
        <MovieCard
          ele={ele}
          key={ele?.id ? `${ele?.media_type || 'media'}-${ele.id}` : uuidv4()}
        />
      ))}
    </Slider>
  );
}

export default MainSlider

