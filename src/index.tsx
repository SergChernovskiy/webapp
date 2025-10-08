import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { serveStatic } from 'hono/cloudflare-workers'
import { renderer } from './renderer'
import { getCookie } from 'hono/cookie'

type Bindings = {
  DB?: D1Database;
}

const app = new Hono<{ Bindings: Bindings }>()

// Middleware
app.use('*', logger())
app.use('/api/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization']
}))

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// Use renderer for HTML pages
app.use(renderer)

// Auth middleware for protected routes
const requireAuth = async (c, next) => {
  const authCookie = getCookie(c, 'auth-token')
  if (!authCookie) {
    return c.redirect('/auth/login')
  }
  await next()
}

// Auth routes
app.get('/auth/login', (c) => {
  return c.render(
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white">Вход в систему</h2>
            <p className="mt-2 text-gray-300">Войдите в свой аккаунт MotionMuse AI</p>
          </div>
          
          <form id="loginForm" className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Email адрес
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="cryptofarm.serg@gmail.com"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                Пароль
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="malish80"
              />
            </div>
            
            <div id="errorMessage" className="hidden text-red-400 text-sm"></div>
            
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
            >
              Войти
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-gray-300">
              Демо вход: <strong>cryptofarm.serg@gmail.com</strong> / <strong>malish80</strong>
            </p>
            <p className="text-gray-300 mt-2">
              Нет аккаунта?{' '}
              <a href="/auth/register" className="text-purple-400 hover:text-purple-300 font-medium">
                Зарегистрироваться
              </a>
            </p>
          </div>
        </div>
      </div>
      
      <script>{`
        // Демо-вход с предустановленными данными
        document.getElementById('loginForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const formData = new FormData(e.target);
          const email = formData.get('email');
          const password = formData.get('password');
          
          // Проверка демо-данных
          if (email === 'cryptofarm.serg@gmail.com' && password === 'malish80') {
            // Установка cookie и перенаправление в админ-панель
            document.cookie = 'auth-token=admin-demo-token; path=/; max-age=86400';
            window.location.href = '/admin/dashboard';
          } else if (email === 'demo@example.com' && password === 'demo123') {
            // Обычный пользователь
            document.cookie = 'auth-token=user-demo-token; path=/; max-age=86400';
            window.location.href = '/dashboard';
          } else {
            document.getElementById('errorMessage').textContent = 'Неверный email или пароль';
            document.getElementById('errorMessage').classList.remove('hidden');
          }
        });
        
        // Автозаполнение для удобства
        document.getElementById('email').value = 'cryptofarm.serg@gmail.com';
        document.getElementById('password').value = 'malish80';
      `}</script>
    </div>
  )
})

app.get('/auth/register', (c) => {
  return c.render(
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white">Регистрация</h2>
            <p className="mt-2 text-gray-300">Создайте аккаунт MotionMuse AI</p>
          </div>
          
          <form id="registerForm" className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                Имя
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Введите ваше имя"
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Email адрес
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Введите ваш email"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                Пароль
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Введите пароль"
              />
            </div>
            
            <div id="errorMessage" className="hidden text-red-400 text-sm"></div>
            
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
            >
              Зарегистрироваться
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-gray-300">
              Уже есть аккаунт?{' '}
              <a href="/auth/login" className="text-purple-400 hover:text-purple-300 font-medium">
                Войти
              </a>
            </p>
          </div>
        </div>
      </div>
      
      <script>{`
        document.getElementById('registerForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          alert('Регистрация временно отключена. Используйте демо-аккаунт.');
          window.location.href = '/auth/login';
        });
      `}</script>
    </div>
  )
})

// Dashboard for regular users
app.get('/dashboard', requireAuth, (c) => {
  return c.render(
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <nav className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-white">MotionMuse AI</h1>
            </div>
            <div className="flex items-center space-x-4">
              <a href="/auth/logout" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
                Выйти
              </a>
            </div>
          </div>
        </div>
      </nav>
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h2 className="text-3xl font-bold text-white mb-8">Панель пользователя</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-video text-purple-400 text-2xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-300">Мои видео</p>
                  <p className="text-2xl font-bold text-white">12</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-brain text-blue-400 text-2xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-300">Мои модели</p>
                  <p className="text-2xl font-bold text-white">3</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-clock text-green-400 text-2xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-300">В обработке</p>
                  <p className="text-2xl font-bold text-white">2</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-check-circle text-emerald-400 text-2xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-300">Готово</p>
                  <p className="text-2xl font-bold text-white">10</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4">Создать видео</h3>
              <p className="text-gray-300 mb-4">Сгенерируйте новое AI видео из текстового описания</p>
              <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-200">
                Создать видео
              </button>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4">Обучить модель</h3>
              <p className="text-gray-300 mb-4">Создайте персонализированную AI модель</p>
              <button className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all duration-200">
                Обучить модель
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})

// Admin Dashboard
app.get('/admin/dashboard', requireAuth, (c) => {
  return c.render(
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <nav className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-white">MotionMuse AI - Админ панель</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-purple-400 font-medium">👑 Администратор</span>
              <a href="/auth/logout" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
                Выйти
              </a>
            </div>
          </div>
        </div>
      </nav>
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h2 className="text-3xl font-bold text-white mb-8">Административная панель</h2>
          
          {/* Статистика */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-users text-purple-400 text-2xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-300">Пользователи</p>
                  <p className="text-2xl font-bold text-white">1,234</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-brain text-blue-400 text-2xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-300">Модели</p>
                  <p className="text-2xl font-bold text-white">456</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-video text-green-400 text-2xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-300">Видео</p>
                  <p className="text-2xl font-bold text-white">7,890</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-cog text-orange-400 text-2xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-300">Активные процессы</p>
                  <p className="text-2xl font-bold text-white">12</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Вкладки управления */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
            <div className="border-b border-white/10">
              <nav className="flex space-x-8 px-6" aria-label="Tabs">
                <button className="border-transparent text-purple-400 border-b-2 border-purple-400 py-4 px-1 text-sm font-medium">
                  Пользователи
                </button>
                <button className="border-transparent text-gray-300 hover:text-white py-4 px-1 text-sm font-medium">
                  Модели
                </button>
                <button className="border-transparent text-gray-300 hover:text-white py-4 px-1 text-sm font-medium">
                  Видео
                </button>
                <button className="border-transparent text-gray-300 hover:text-white py-4 px-1 text-sm font-medium">
                  Активное обучение
                </button>
              </nav>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">А</span>
                    </div>
                    <div>
                      <p className="text-white font-medium">Администратор</p>
                      <p className="text-gray-300 text-sm">cryptofarm.serg@gmail.com</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-900 text-purple-200">
                      Админ
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900 text-green-200">
                      Активен
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">Д</span>
                    </div>
                    <div>
                      <p className="text-white font-medium">Демо пользователь</p>
                      <p className="text-gray-300 text-sm">demo@example.com</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-900 text-blue-200">
                      Пользователь
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900 text-green-200">
                      Активен
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})

// Logout route
app.get('/auth/logout', (c) => {
  c.header('Set-Cookie', 'auth-token=; Path=/; Max-Age=0')
  return c.redirect('/')
})

// Main page
app.get('/', (c) => {
  return c.render(
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
            MotionMuse AI
          </h1>
          <p className="text-xl text-gray-300">
            Создавайте потрясающие AI-видео с помощью нейронных сетей
          </p>
        </header>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg mb-4 flex items-center justify-center">
              <i className="fas fa-video text-white text-xl"></i>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">AI Генерация Видео</h3>
            <p className="text-gray-300">Создавайте уникальные видео из текстовых описаний</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg mb-4 flex items-center justify-center">
              <i className="fas fa-brain text-white text-xl"></i>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Обучение Моделей</h3>
            <p className="text-gray-300">Тренируйте собственные AI модели для персонализированного контента</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg mb-4 flex items-center justify-center">
              <i className="fas fa-magic text-white text-xl"></i>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Творческий Контроль</h3>
            <p className="text-gray-300">Полный контроль над стилем, движением и эстетикой</p>
          </div>
        </div>
        
        <div className="text-center">
          <a href="/auth/login" className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-200 mr-4">
            Войти
          </a>
          <a href="/auth/register" className="inline-block bg-white/10 backdrop-blur-sm text-white px-8 py-3 rounded-lg font-semibold border border-white/20 hover:bg-white/20 transition-all duration-200">
            Регистрация
          </a>
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-gray-400 text-sm">
            Демо доступ: <strong>cryptofarm.serg@gmail.com</strong> / <strong>malish80</strong> (админ)
          </p>
        </div>
      </div>
    </div>
  )
})

export default app
