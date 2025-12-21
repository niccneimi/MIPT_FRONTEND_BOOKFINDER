import { Search } from '../../components/Search/Search';
import { BookList } from '../../components/BookList/BookList';
import { Pagination } from '../../components/Pagination/Pagination';
import styles from './Home.module.css';

export const Home = () => {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1 className={styles.title}>BookFinder</h1>
        <p className={styles.subtitle}>Умный поисковик книг</p>
      </div>
      <Search />
      <BookList />
      <Pagination />
    </div>
  );
};



