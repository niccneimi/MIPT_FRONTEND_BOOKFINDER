import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { Header } from './components/Header/Header';
import { Home } from './pages/Home/Home';
import { BookDetail } from './pages/BookDetail/BookDetail';
import { ReadingList } from './pages/ReadingList/ReadingList';
import { Login } from './pages/Login/Login';
import { Register } from './pages/Register/Register';
import { NotificationContainer } from './components/Notification/NotificationContainer';
import { useAppSelector, useAppDispatch } from './hooks/redux';
import { removeNotification } from './store/slices/notificationSlice';
import './App.css';

function AppContent() {
  const notifications = useAppSelector((state) => state.notifications.notifications);
  const dispatch = useAppDispatch();

  return (
    <>
      <BrowserRouter>
        <div className="app">
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/book/:id" element={<BookDetail />} />
              <Route path="/reading-list" element={<ReadingList />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
      <NotificationContainer
        notifications={notifications}
        onRemove={(id) => dispatch(removeNotification(id))}
      />
    </>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;

