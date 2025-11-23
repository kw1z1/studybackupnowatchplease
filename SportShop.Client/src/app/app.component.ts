import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from './services/auth.service';
import { ProductService, Product } from './services/product.service';
import { AddProductModalComponent } from './components/add-product-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AddProductModalComponent],
  template: `
    <!-- Шапка -->
    <header style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 1rem 0; box-shadow: 0 2px 10px rgba(0,0,0,0.1); position: sticky; top: 0; z-index: 100;">
      <div style="max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; padding: 0 20px;">
        <h1 style="margin: 0; font-size: 1.8rem;">🏪 SportShop</h1>
        
        <nav style="display: flex; align-items: center; gap: 1.5rem;">
          @if (authService.isLoggedIn()) {
            <div style="display: flex; align-items: center; gap: 1rem;">
              <span style="font-weight: 500;">👋 Привет, {{ authService.getCurrentUser()?.firstName }}!</span>
              <button (click)="logout()" style="background: rgba(255,255,255,0.2); color: white; border: 1px solid rgba(255,255,255,0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; transition: all 0.3s ease;">
                🚪 Выйти
              </button>
            </div>
          } @else {
            <div style="display: flex; gap: 1rem;">
              <a [routerLink]="['/login']" style="color: white; text-decoration: none; padding: 0.5rem 1rem; border-radius: 6px; transition: background-color 0.3s ease;">🔐 Войти</a>
              <a [routerLink]="['/register']" style="color: white; text-decoration: none; padding: 0.5rem 1rem; border-radius: 6px; transition: background-color 0.3s ease;">📝 Регистрация</a>
            </div>
          }
        </nav>
      </div>
    </header>

    <!-- Основной контент -->
    <main style="min-height: calc(100vh - 80px); background: #f8f9fa;">
      @if (!authService.isLoggedIn()) {
        <!-- Для неавторизованных -->
        <div style="display: flex; justify-content: center; align-items: center; min-height: 80vh; padding: 2rem;">
          <div style="background: white; padding: 3rem; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); text-align: center; max-width: 500px; width: 100%;">
            <h2 style="margin-bottom: 1rem; color: #333;">🔐 Добро пожаловать в SportShop!</h2>
            <p style="color: #666; margin-bottom: 2rem; font-size: 1.1rem;">Для доступа к каталогу товаров необходимо войти в систему</p>
            
            <div style="display: flex; gap: 1rem; justify-content: center; margin-bottom: 2rem; flex-wrap: wrap;">
              <a [routerLink]="['/login']" style="background: #667eea; color: white; padding: 0.75rem 1.5rem; border-radius: 6px; text-decoration: none; font-weight: 500; transition: background-color 0.3s ease;">🔐 Войти в систему</a>
              <a [routerLink]="['/register']" style="background: #28a745; color: white; padding: 0.75rem 1.5rem; border-radius: 6px; text-decoration: none; font-weight: 500; transition: background-color 0.3s ease;">📝 Создать аккаунт</a>
            </div>
            
            <div style="background: #f8f9fa; padding: 1.5rem; border-radius: 8px; border-left: 4px solid #667eea;">
              <h3 style="margin-bottom: 1rem; color: #333;">🧪 Тестовый аккаунт:</h3>
              <p style="text-align: left; margin: 0.5rem 0;"><strong>Email:</strong> admin@sportshop.ru</p>
              <p style="text-align: left; margin: 0.5rem 0;"><strong>Пароль:</strong> 123</p>
            </div>
          </div>
        </div>
      } @else {
        <!-- Для авторизованных -->
        <div style="max-width: 1200px; margin: 0 auto; padding: 2rem;">
          <!-- Заголовок -->
          <div style="text-align: center; margin-bottom: 2rem;">
            <h2 style="color: #333; margin-bottom: 0.5rem;">🎉 Добро пожаловать, {{ authService.getCurrentUser()?.firstName }}!</h2>
            <p style="color: #666; font-size: 1.1rem;">Управляйте каталогом спортивных товаров</p>
          </div>

          <!-- Панель управления -->
          <div style="background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin-bottom: 2rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
              <!-- Фильтр -->
              <div style="display: flex; align-items: center; gap: 1rem;">
                <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-weight: 500;">
                  <input type="checkbox" [(ngModel)]="showForChildrenOnly" style="width: 18px; height: 18px;">
                  🧒 Только для детей
                </label>
              </div>

              <!-- Кнопки -->
              <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                <button (click)="loadProducts()" [disabled]="isLoading" 
                        style="background: #17a2b8; color: white; padding: 0.5rem 1rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 500; transition: all 0.3s ease;">
                  {{ isLoading ? '⏳ Загрузка...' : '🔄 Обновить' }}
                </button>
                <button (click)="addTestProduct()" 
                        style="background: #28a745; color: white; padding: 0.5rem 1rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 500; transition: all 0.3s ease;">
                  ➕ Тестовый товар
                </button>
                <button (click)="showAddModal = true"
                        style="background: #ffc107; color: #212529; padding: 0.5rem 1rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 500; transition: all 0.3s ease;">
                  🎨 Создать товар
                </button>
              </div>
            </div>
          </div>

          <!-- Статистика -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
            <div style="background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-align: center; transition: transform 0.3s ease;">
              <div style="font-size: 2rem; font-weight: bold; color: #667eea; margin-bottom: 0.5rem;">{{ productsCount }}</div>
              <div style="color: #666; font-weight: 500;">Всего товаров</div>
            </div>
            <div style="background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-align: center; transition: transform 0.3s ease;">
              <div style="font-size: 2rem; font-weight: bold; color: #28a745; margin-bottom: 0.5rem;">{{ childrenProductsCount }}</div>
              <div style="color: #666; font-weight: 500;">Для детей</div>
            </div>
            <div style="background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-align: center; transition: transform 0.3s ease;">
              <div style="font-size: 2rem; font-weight: bold; color: #dc3545; margin-bottom: 0.5rem;">{{ productsCount - childrenProductsCount }}</div>
              <div style="color: #666; font-weight: 500;">Для взрослых</div>
            </div>
          </div>

          <!-- Список товаров -->
          <div style="background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h3 style="margin-bottom: 1.5rem; color: #333;">📦 Каталог товаров ({{ filteredProducts.length }})</h3>
            
            @if (error) {
              <div style="background: #f8d7da; color: #721c24; padding: 1rem; border-radius: 6px; margin-bottom: 1rem; text-align: center; border: 1px solid #f5c6cb;">
                ❌ {{ error }}
              </div>
            }

            @if (filteredProducts.length === 0 && !isLoading) {
              <div style="text-align: center; padding: 3rem; color: #666;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">😔</div>
                <h4 style="margin-bottom: 1rem; color: #333;">Товары не найдены</h4>
                <p style="margin-bottom: 2rem;">Попробуйте изменить фильтры или добавить новые товары</p>
                <button (click)="showAddModal = true" style="background: #667eea; color: white; padding: 0.75rem 1.5rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 500;">
                  🎨 Создать первый товар
                </button>
              </div>
            }

            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem;">
              @for (product of filteredProducts; track product.id) {
                <div style="border: 1px solid #e9ecef; border-radius: 8px; overflow: hidden; transition: all 0.3s ease; background: white; position: relative;">
                  <div style="position: relative; height: 200px; overflow: hidden;">
                    <img [src]="product.image" [alt]="product.name" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s ease;">
                    <div style="position: absolute; top: 0.5rem; right: 0.5rem; background: rgba(255,255,255,0.95); padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 500; backdrop-filter: blur(10px);">
                      {{ product.forChildren ? '🧒 Детский' : '👨 Взрослый' }}
                    </div>
                    <div style="position: absolute; bottom: 0.5rem; left: 0.5rem; background: rgba(40, 167, 69, 0.95); color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 500;">
                      💰 {{ product.price }} ₽
                    </div>
                  </div>
                  
                  <div style="padding: 1.5rem;">
                    <h4 style="font-size: 1.2rem; font-weight: 600; margin-bottom: 1rem; color: #333; line-height: 1.4;">{{ product.name }}</h4>
                    
                    <div style="margin-bottom: 1rem;">
                      <span style="background: #f8f9fa; padding: 0.375rem 0.75rem; border-radius: 4px; font-size: 0.9rem; color: #666; display: inline-flex; align-items: center; gap: 0.25rem;">
                        🎨 {{ product.color }}
                      </span>
                    </div>

                    <div style="margin-bottom: 1.5rem;">
                      <strong style="display: block; margin-bottom: 0.5rem; color: #333;">🏆 Категории:</strong>
                      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                        @if (product.sport1) { 
                          <span style="background: #e7f3ff; color: #667eea; padding: 0.375rem 0.75rem; border-radius: 4px; font-size: 0.8rem; font-weight: 500;">
                            {{ product.sport1 }}
                          </span> 
                        }
                        @if (product.sport2) { 
                          <span style="background: #e7f3ff; color: #667eea; padding: 0.375rem 0.75rem; border-radius: 4px; font-size: 0.8rem; font-weight: 500;">
                            {{ product.sport2 }}
                          </span> 
                        }
                        @if (product.sport3) { 
                          <span style="background: #e7f3ff; color: #667eea; padding: 0.375rem 0.75rem; border-radius: 4px; font-size: 0.8rem; font-weight: 500;">
                            {{ product.sport3 }}
                          </span> 
                        }
                      </div>
                    </div>

                    <button (click)="deleteProduct(product.id)" [disabled]="isDeleting === product.id"
                            style="background: #dc3545; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; font-size: 0.9rem; font-weight: 500; transition: all 0.3s ease; width: 100%;">
                      {{ isDeleting === product.id ? '⏳ Удаление...' : '🗑️ Удалить товар' }}
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </main>

    <!-- Модальное окно добавления товара -->
    @if (showAddModal) {
      <app-add-product-modal
        (productAdded)="onProductAdded($event)"
        (closed)="showAddModal = false">
      </app-add-product-modal>
    }

    <router-outlet></router-outlet>
  `
})
export class AppComponent implements OnInit {
  products: Product[] = [];
  showForChildrenOnly = false;
  isLoading = false;
  error = '';
  isDeleting: number | null = null;
  showAddModal = false;

  constructor(
    public authService: AuthService,
    private productService: ProductService
  ) { }

  ngOnInit() {
    this.authService.initializeUser();
    if (this.authService.isLoggedIn()) {
      this.loadProducts();
    }
  }

  get productsCount(): number { return this.products.length; }
  get childrenProductsCount(): number { return this.products.filter(p => p.forChildren).length; }
  get filteredProducts(): Product[] {
    return this.showForChildrenOnly ? this.products.filter(p => p.forChildren) : this.products;
  }

  loadProducts() {
    this.isLoading = true;
    this.error = '';
    
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.error = error.message;
        this.isLoading = false;
      }
    });
  }

  addTestProduct() {
    const testProduct: Product = {
      id: 0,
      name: 'Спортивный товар ' + (this.products.length + 1),
      price: Math.floor(Math.random() * 5000) + 500,
      image: 'https://via.placeholder.com/200?text=Товар+' + (this.products.length + 1),
      color: ['красный', 'синий', 'зеленый', 'черный', 'оранжевый'][Math.floor(Math.random() * 5)],
      forChildren: Math.random() > 0.5,
      sport1: ['Футбол', 'Баскетбол', 'Теннис', 'Плавание', 'Фитнес'][Math.floor(Math.random() * 5)],
      sport2: ['Волейбол', 'Бадминтон', 'Бег', 'Йога', 'Велоспорт'][Math.floor(Math.random() * 5)],
      sport3: ['Туризм', 'Скалолазание', 'Лыжи', 'Сноуборд', 'Гольф'][Math.floor(Math.random() * 5)]
    };

    this.productService.createProduct(testProduct).subscribe({
      next: () => this.loadProducts(),
      error: (error) => this.error = error.message
    });
  }

  onProductAdded(product: Product) {
    this.productService.createProduct(product).subscribe({
      next: () => {
        this.loadProducts();
        this.showAddModal = false;
      },
      error: (error) => this.error = error.message
    });
  }

  deleteProduct(id: number) {
    this.isDeleting = id;
    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.loadProducts();
        this.isDeleting = null;
      },
      error: (error) => {
        this.error = error.message;
        this.isDeleting = null;
      }
    });
  }

  logout() {
    this.authService.logout();
    window.location.reload();
  }
}