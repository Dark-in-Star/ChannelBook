import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { MotionConfig } from 'motion/react';
import App from './App.jsx';
import './styles.css';
createRoot(document.getElementById('root')).render(<BrowserRouter><MotionConfig reducedMotion="user"><App /></MotionConfig></BrowserRouter>);
