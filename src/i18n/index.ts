import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  ua: {
    translation: {
      // Navigation
      home: 'Головна',
      transport: 'Транспорт',
      utilities: 'Комунальні платежі',
      map: 'Карта міста',
      petitions: 'Петиції',
      profile: 'Профіль',
      admin: 'Адміністрування',
      menu: 'Меню',
      logout: 'Вийти',
      
      // Common
      loading: 'Завантаження...',
      error: 'Помилка',
      success: 'Успішно',
      save: 'Зберегти',
      cancel: 'Скасувати',
      delete: 'Видалити',
      edit: 'Редагувати',
      create: 'Створити',
      back: 'Назад',
      
      // Auth
      login: 'Увійти',
      register: 'Зареєструватися',
      phone: 'Номер телефону',
      fullName: 'Повне ім\'я',
      welcome: 'Ласкаво просимо',
      welcomeBack: 'З поверненням',
      
      // Home
      homeTitle: 'БЦ - Біла Церква',
      homeSubtitle: 'Єдиний цифровий міський помічник',
      selectModule: 'Оберіть модуль',
      
      // Transport
      transportTitle: 'Транспорт',
      buyTicket: 'Купити квиток',
      routes: 'Маршрути',
      routeSearch: 'Пошук маршрутів',
      schedule: 'Розклад',
      nearestStop: 'Найближча зупинка',
      parking: 'Паркування',
      parkingMap: 'Карта паркування',
      parkingZones: 'Паркувальні зони',
      myTickets: 'Мої квитки',
      ticketTypes: {
        bus: 'Автобус',
        trolleybus: 'Тролейбус',
        marshrutka: 'Маршрутка',
        tram: 'Трамвай'
      },
      
      // Utilities
      utilitiesTitle: 'Комунальні платежі',
      electricityBill: 'Електроенергія',
      gasBill: 'Газ',
      waterBill: 'Водопостачання',
      heatingBill: 'Опалення',
      payBill: 'Сплатити',
      
      // Map
      mapTitle: 'Карта міста',
      shelters: 'Укриття',
      cnaps: 'ЦНАПи',
      hospitals: 'Лікарні',
      schools: 'Школи',
      parkingLots: 'Паркінги',
      
      // Petitions
      petitionsTitle: 'Петиції',
      createPetition: 'Створити петицію',
      votesCount: 'голосів',
      targetVotes: 'ціль',
      vote: 'Проголосувати',
      
      // Admin
      adminTitle: 'Адміністрування',
      manageModules: 'Управління модулями',
      manageUsers: 'Управління користувачами',
      manageContent: 'Управління контентом',
      statistics: 'Статистика'
    }
  },
  en: {
    translation: {
      // Navigation
      home: 'Home',
      transport: 'Transport',
      utilities: 'Utilities',
      map: 'City Map',
      petitions: 'Petitions',
      profile: 'Profile',
      admin: 'Administration',
      logout: 'Logout',
      
      // Common
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      create: 'Create',
      back: 'Back',
      
      // Auth
      login: 'Login',
      register: 'Register',
      phone: 'Phone Number',
      fullName: 'Full Name',
      welcome: 'Welcome',
      welcomeBack: 'Welcome Back',
      
      // Home
      homeTitle: 'BC - Bila Tserkva',
      homeSubtitle: 'Unified digital city assistant',
      selectModule: 'Select Module',
      
      // Transport
      transportTitle: 'Transport',
      buyTicket: 'Buy Ticket',
      routes: 'Routes',
      routeSearch: 'Route Search',
      schedule: 'Schedule',
      nearestStop: 'Nearest Stop',
      parking: 'Parking',
      parkingMap: 'Parking Map',
      parkingZones: 'Parking Zones',
      myTickets: 'My Tickets',
      ticketTypes: {
        bus: 'Bus',
        trolleybus: 'Trolleybus',
        marshrutka: 'Marshrutka',
        tram: 'Tram'
      },
      
      // Utilities
      utilitiesTitle: 'Utilities',
      electricityBill: 'Electricity',
      gasBill: 'Gas',
      waterBill: 'Water',
      heatingBill: 'Heating',
      payBill: 'Pay Bill',
      
      // Map
      mapTitle: 'City Map',
      shelters: 'Shelters',
      cnaps: 'CNAPs',
      hospitals: 'Hospitals',
      schools: 'Schools',
      parkingLots: 'Parking Lots',
      
      // Petitions
      petitionsTitle: 'Petitions',
      createPetition: 'Create Petition',
      votesCount: 'votes',
      targetVotes: 'target',
      vote: 'Vote',
      
      // Admin
      adminTitle: 'Administration',
      manageModules: 'Manage Modules',
      manageUsers: 'Manage Users',
      manageContent: 'Manage Content',
      statistics: 'Statistics'
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'ua',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;