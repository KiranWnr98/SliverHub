import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CategoryImage from '../CategoryImage/CategoryImage';
import type { Category } from '../../types';

interface Props {
  category: Category;
}

const MotionLink = motion(Link);

export default function CategoryCard({ category }: Props) {
  return (
    <MotionLink
      to={`/shop?category=${encodeURIComponent(category.name)}`}
      className="category-card"
      whileHover={{ y: -10 }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="category-image">
        <CategoryImage
          image={category.image}
          alt={`Silver ${category.name}`}
        />

        <div className="category-overlay">
          <ArrowRight size={25} />
        </div>
      </div>

      <h3>{category.name}</h3>
      <p>{category.subtitle}</p>
    </MotionLink>
  );
}