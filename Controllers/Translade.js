// Diccionario de traducciones
const translations = {
  'es': {
    // Navbar y menú
    'translateBtn': 'Traducir al inglés',
    'homeLink': 'Inicio',
    'loginLink': 'Login',
    'registerLink': 'Registro',
    'menuToggleAlt': 'Menú',
    'userAvatarAlt': 'Perfil',
    'profileLink': 'Perfil',
    'logoutLink': 'Cerrar sesión',
    
    // Hero Section
    'heroTitle': 'Conectamos servicios locales con tu necesidad',
    'heroSubtitle': 'En La Paz y zonas aledañas. Encuentra profesionales de confianza en un solo lugar.',
    'ctaButton': 'Registrate',
    
    // Categories Section
    'categoriesTitle': 'Categorías Populares',
    'plumbingCard': 'Plomería',
    'electricityCard': 'Electricidad',
    'cleaningCard': 'Limpieza',
    
    // FAQ Section
    'faqTitle': 'Preguntas Frecuentes',
    'faq1Title': '¿Cómo funciona la plataforma?',
    'faq1Content': 'ServiciOS conecta clientes con proveedores locales de diversos rubros.',
    'faq2Title': '¿Es gratis registrarse?',
    'faq2Content': 'El registro para clientes es completamente gratuito.',
    'faq3Title': '¿Puedo contactar al proveedor directamente?',
    'faq3Content': 'Sí, puedes contactar a través de la plataforma de forma segura.',
    
    // Featured Providers
    'providersTitle': 'Proveedores Destacados',
    'provider1Name': 'Juan Pérez - Plomero',
    'provider1Desc': 'Experto en reparaciones urgentes.',
    'provider2Name': 'Ana Torres - Electricista',
    'provider2Desc': 'Instalaciones y mantenimiento eléctrico.',
    'provider3Name': 'Pedro Gómez - Limpieza',
    'provider3Desc': 'Servicios de limpieza profesional.',
    
    // Testimonials
    'testimonialsTitle': 'Testimonios',
    'testimonial1': '"Encontré un electricista en minutos, ¡muy recomendado!" - María L.',
    'testimonial2': '"La plataforma es rápida y confiable." - Carlos R.',
    
    // Blog
    'blogTitle': 'Blog',
    'blog1Title': 'Guía de proveedores de restaurantes',
    'blog1Content': 'Vendedores locales vs grandes — qué conviene a tu negocio.',
    'blog1Link': 'Leer artículo',
    'blog2Title': 'Importancia de profesionales locales',
    'blog2Content': 'Confianza, rapidez y personalización en servicios a domicilio.',
    'blog2Link': 'Leer artículo',
    
    // Footer
    'contactLink': 'Contacto',
    'termsLink': 'Términos',
    'copyright': '© 2025 ServiciOS - BitWare'
  },
  'en': {
    // Navbar y menú
    'translateBtn': 'Translate to Spanish',
    'homeLink': 'Home',
    'loginLink': 'Login',
    'registerLink': 'Register',
    'menuToggleAlt': 'Menu',
    'userAvatarAlt': 'Profile',
    'profileLink': 'Profile',
    'logoutLink': 'Logout',
    
    // Hero Section
    'heroTitle': 'We connect local services with your needs',
    'heroSubtitle': 'In La Paz and surrounding areas. Find trusted professionals in one place.',
    'ctaButton': 'Sign Up',
    
    // Categories Section
    'categoriesTitle': 'Popular Categories',
    'plumbingCard': 'Plumbing',
    'electricityCard': 'Electricity',
    'cleaningCard': 'Cleaning',
    
    // FAQ Section
    'faqTitle': 'Frequently Asked Questions',
    'faq1Title': 'How does the platform work?',
    'faq1Content': 'ServiciOS connects customers with local providers from various sectors.',
    'faq2Title': 'Is registration free?',
    'faq2Content': 'Registration for customers is completely free.',
    'faq3Title': 'Can I contact the provider directly?',
    'faq3Content': 'Yes, you can contact them securely through the platform.',
    
    // Featured Providers
    'providersTitle': 'Featured Providers',
    'provider1Name': 'Juan Pérez - Plumber',
    'provider1Desc': 'Expert in urgent repairs.',
    'provider2Name': 'Ana Torres - Electrician',
    'provider2Desc': 'Electrical installations and maintenance.',
    'provider3Name': 'Pedro Gómez - Cleaning',
    'provider3Desc': 'Professional cleaning services.',
    
    // Testimonials
    'testimonialsTitle': 'Testimonials',
    'testimonial1': '"I found an electrician in minutes, highly recommended!" - María L.',
    'testimonial2': '"The platform is fast and reliable." - Carlos R.',
    
    // Blog
    'blogTitle': 'Blog',
    'blog1Title': 'Restaurant supplier guide',
    'blog1Content': 'Local vendors vs big ones — what works best for your business.',
    'blog1Link': 'Read article',
    'blog2Title': 'Importance of local professionals',
    'blog2Content': 'Trust, speed and personalization in home services.',
    'blog2Link': 'Read article',
    
    // Footer
    'contactLink': 'Contact',
    'termsLink': 'Terms',
    'copyright': '© 2025 ServiciOS - BitWare'
  }
};

// Estado del idioma actual
let currentLanguage = 'es';

// Función para cambiar el idioma
function toggleLanguage() {
  // Alternar entre español e inglés
  currentLanguage = currentLanguage === 'es' ? 'en' : 'es';
  
  // Aplicar traducciones
  applyTranslations(currentLanguage);
  
  // Actualizar el texto del botón
  const translateBtn = document.getElementById('translateBtn');
  if (translateBtn) {
    translateBtn.textContent = translations[currentLanguage]['translateBtn'];
  }
}

// Función para aplicar las traducciones
function applyTranslations(lang) {
  const langData = translations[lang];
  
  // Actualizar elementos del menú
  const homeLink = document.querySelector('.menu a[href="index.html"]');
  if (homeLink) homeLink.textContent = langData['homeLink'];
  
  const loginLink = document.querySelector('.menu a[href="login.html"]');
  if (loginLink) loginLink.textContent = langData['loginLink'];
  
  const registerLink = document.querySelector('.menu a[href="register.html"]');
  if (registerLink) registerLink.textContent = langData['registerLink'];
  
  // Actualizar elementos del navbar
  const menuToggle = document.querySelector('.menu-toggle');
  if (menuToggle) menuToggle.alt = langData['menuToggleAlt'];
  
  const userAvatar = document.querySelector('.user-avatar');
  if (userAvatar) userAvatar.alt = langData['userAvatarAlt'];
  
  const profileLink = document.querySelector('.dropdown-menu a[href="perfil.html"]');
  if (profileLink) profileLink.textContent = langData['profileLink'];
  
  const logoutLink = document.querySelector('#logoutBtn');
  if (logoutLink) logoutLink.textContent = langData['logoutLink'];
  
  // Hero Section
  const heroTitle = document.querySelector('.hero h2');
  if (heroTitle) heroTitle.textContent = langData['heroTitle'];
  
  const heroSubtitle = document.querySelector('.hero p');
  if (heroSubtitle) heroSubtitle.textContent = langData['heroSubtitle'];
  
  const ctaButton = document.querySelector('.hero .cta-button');
  if (ctaButton) ctaButton.textContent = langData['ctaButton'];
  
  // Categorías Populares
  const categoriesTitle = document.querySelector('.categories .section-title');
  if (categoriesTitle) categoriesTitle.textContent = langData['categoriesTitle'];
  
  const categoryCards = document.querySelectorAll('.categories .card h4');
  if (categoryCards.length >= 3) {
    categoryCards[0].textContent = langData['plumbingCard'];
    categoryCards[1].textContent = langData['electricityCard'];
    categoryCards[2].textContent = langData['cleaningCard'];
  }
  
  // Preguntas Frecuentes
  const faqTitle = document.querySelectorAll('.categories .section-title')[1];
  if (faqTitle) faqTitle.textContent = langData['faqTitle'];
  
  const faqCards = document.querySelectorAll('.categories .card');
  if (faqCards.length >= 6) {
    const faq1 = faqCards[3];
    const faq2 = faqCards[4];
    const faq3 = faqCards[5];
    
    if (faq1) {
      const faq1Title = faq1.querySelector('h4');
      const faq1Content = faq1.querySelector('p');
      if (faq1Title) faq1Title.textContent = langData['faq1Title'];
      if (faq1Content) faq1Content.textContent = langData['faq1Content'];
    }
    
    if (faq2) {
      const faq2Title = faq2.querySelector('h4');
      const faq2Content = faq2.querySelector('p');
      if (faq2Title) faq2Title.textContent = langData['faq2Title'];
      if (faq2Content) faq2Content.textContent = langData['faq2Content'];
    }
    
    if (faq3) {
      const faq3Title = faq3.querySelector('h4');
      const faq3Content = faq3.querySelector('p');
      if (faq3Title) faq3Title.textContent = langData['faq3Title'];
      if (faq3Content) faq3Content.textContent = langData['faq3Content'];
    }
  }
  
  // Proveedores Destacados
  const providersTitle = document.querySelectorAll('.categories .section-title')[2];
  if (providersTitle) providersTitle.textContent = langData['providersTitle'];
  
  const providerCards = document.querySelectorAll('.categories .card');
  if (providerCards.length >= 9) {
    const provider1 = providerCards[6];
    const provider2 = providerCards[7];
    const provider3 = providerCards[8];
    
    if (provider1) {
      const provider1Name = provider1.querySelector('h4');
      const provider1Desc = provider1.querySelector('p');
      if (provider1Name) provider1Name.textContent = langData['provider1Name'];
      if (provider1Desc) provider1Desc.textContent = langData['provider1Desc'];
    }
    
    if (provider2) {
      const provider2Name = provider2.querySelector('h4');
      const provider2Desc = provider2.querySelector('p');
      if (provider2Name) provider2Name.textContent = langData['provider2Name'];
      if (provider2Desc) provider2Desc.textContent = langData['provider2Desc'];
    }
    
    if (provider3) {
      const provider3Name = provider3.querySelector('h4');
      const provider3Desc = provider3.querySelector('p');
      if (provider3Name) provider3Name.textContent = langData['provider3Name'];
      if (provider3Desc) provider3Desc.textContent = langData['provider3Desc'];
    }
  }
  
  // Testimonios
  const testimonialsTitle = document.querySelectorAll('.categories .section-title')[3];
  if (testimonialsTitle) testimonialsTitle.textContent = langData['testimonialsTitle'];
  
  const testimonialCards = document.querySelectorAll('.categories .card');
  if (testimonialCards.length >= 11) {
    const testimonial1 = testimonialCards[9];
    const testimonial2 = testimonialCards[10];
    
    if (testimonial1) {
      const testimonial1Content = testimonial1.querySelector('p');
      if (testimonial1Content) testimonial1Content.textContent = langData['testimonial1'];
    }
    
    if (testimonial2) {
      const testimonial2Content = testimonial2.querySelector('p');
      if (testimonial2Content) testimonial2Content.textContent = langData['testimonial2'];
    }
  }
  
  // Blog
  const blogTitle = document.querySelectorAll('.categories .section-title')[4];
  if (blogTitle) blogTitle.textContent = langData['blogTitle'];
  
  const blogCards = document.querySelectorAll('.categories .card');
  if (blogCards.length >= 13) {
    const blog1 = blogCards[11];
    const blog2 = blogCards[12];
    
    if (blog1) {
      const blog1Title = blog1.querySelector('h4');
      const blog1Content = blog1.querySelector('p');
      const blog1Link = blog1.querySelector('.cta-button');
      
      if (blog1Title) blog1Title.textContent = langData['blog1Title'];
      if (blog1Content) blog1Content.textContent = langData['blog1Content'];
      if (blog1Link) blog1Link.textContent = langData['blog1Link'];
    }
    
    if (blog2) {
      const blog2Title = blog2.querySelector('h4');
      const blog2Content = blog2.querySelector('p');
      const blog2Link = blog2.querySelector('.cta-button');
      
      if (blog2Title) blog2Title.textContent = langData['blog2Title'];
      if (blog2Content) blog2Content.textContent = langData['blog2Content'];
      if (blog2Link) blog2Link.textContent = langData['blog2Link'];
    }
  }
  
  // Footer
  const contactLink = document.querySelector('a[href="contacto.html"]');
  if (contactLink) contactLink.textContent = langData['contactLink'];
  
  const termsLink = document.querySelector('a[href="términos.html"]');
  if (termsLink) termsLink.textContent = langData['termsLink'];
  
  const copyright = document.querySelector('.copyright p');
  if (copyright) copyright.textContent = langData['copyright'];
}

// Inicializar el idioma al cargar la página
document.addEventListener('DOMContentLoaded', function() {
  applyTranslations(currentLanguage);
});
