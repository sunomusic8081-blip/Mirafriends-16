import React from 'react';
import { createRoot } from 'react-dom/client';
import MiraFriendsApp from './site-app.jsx';
import { MiraSplashManager } from './site-seasonal.jsx';
import { MiraSoundRuntime } from './site-personalize.jsx';
import './site-style.css';

createRoot(document.getElementById('root')).render(<React.StrictMode><MiraSoundRuntime /><MiraSplashManager><MiraFriendsApp /></MiraSplashManager></React.StrictMode>);
