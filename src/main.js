import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

axios.defaults.baseURL = 'http://localhost:8081/api';



const app = createApp(App);
app.use(router);
app.config.globalProperties.$axios = axios;
app.mount('#app');