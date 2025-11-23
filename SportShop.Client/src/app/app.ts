import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  color: string;
  forChildren: boolean;
  sport1: string;
  sport2: string;
  sport3: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  template: `
    <div class="product-list">
      <h2>🏪 Магазин спорттоваров "СпортМир"</h2>
      
      <div class="filter">
        <label>
          <input type="checkbox" 
                 [(ngModel)]="showForChildrenOnly">
          🧒 Только для детей
        </label>
        
        <button (click)="loadProducts()" class="reload-btn">
          🔄 Обновить данные
        </button>
      </div>

      @if (isLoading) {
        <div class="loading">⏳ Загрузка данных с сервера...</div>
      }

      @if (error) {
        <div class="error">❌ {{ error }}</div>
      }

      @if (!isLoading && !error) {
        <div class="products-grid">
          @for (product of filteredProducts; track product.id) {
            <div class="product-card">
              <img [src]="product.image" [alt]="product.name" class="product-image">
              
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <p class="product-price">💰 {{ product.price }} ₽</p>
                <p class="product-color">🎨 Цвет: {{ product.color }}</p>
                <p class="product-children">
                  👶 Для детей: 
                  <span [class]="product.forChildren ? 'yes' : 'no'">
                    {{ product.forChildren ? 'Да' : 'Нет' }}
                  </span>
                </p>
                
                <div class="categories">
                  <strong>🏆 Категории:</strong>
                  <ul>
                    @if (product.sport1) { <li>{{ product.sport1 }}</li> }
                    @if (product.sport2) { <li>{{ product.sport2 }}</li> }
                    @if (product.sport3) { <li>{{ product.sport3 }}</li> }
                  </ul>
                </div>
              </div>
            </div>
          }
        </div>

        @if (filteredProducts.length === 0) {
          <div class="no-products">😔 Товары не найдены</div>
        }
      }
    </div>
  `,
  styles: `
    .product-list { max-width: 1200px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif; }
    .filter { margin: 20px 0; padding: 15px; background-color: #f8f9fa; border-radius: 8px; border-left: 4px solid #007bff; display: flex; justify-content: space-between; align-items: center; }
    .filter label { display: flex; align-items: center; gap: 10px; font-weight: bold; cursor: pointer; }
    .filter input { width: 18px; height: 18px; }
    .reload-btn { background: #28a745; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-weight: bold; }
    .reload-btn:hover { background: #218838; }
    .loading, .error, .no-products { text-align: center; padding: 40px; font-size: 1.2em; margin: 20px 0; border-radius: 8px; }
    .loading { background: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb; }
    .error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
    .no-products { background: #f8f9fa; color: #666; }
    .products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; margin-top: 20px; }
    .product-card { border: 1px solid #e0e0e0; border-radius: 12px; padding: 20px; background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: transform 0.2s, box-shadow 0.2s; }
    .product-card:hover { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(0,0,0,0.15); }
    .product-image { width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin-bottom: 15px; }
    .product-name { color: #333; margin: 0 0 10px 0; font-size: 1.2em; }
    .product-price { font-size: 1.3em; font-weight: bold; color: #28a745; margin: 10px 0; }
    .product-color, .product-children { margin: 5px 0; color: #666; }
    .yes { color: #28a745; font-weight: bold; }
    .no { color: #dc3545; font-weight: bold; }
    .categories { margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; }
    .categories ul { margin: 5px 0; padding-left: 20px; }
    .categories li { margin: 3px 0; color: #555; }
  `
})
export class AppComponent implements OnInit {
  products: Product[] = [];
  showForChildrenOnly = false;
  isLoading = true;
  error: string | null = null;

  constructor(private http: HttpClient) { }

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.isLoading = true;
    this.error = null;
    
    this.http.get<Product[]>('https://localhost:7000/api/products').subscribe({
      next: (data) => {
        this.products = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.error = 'Ошибка при загрузке данных с сервера';
        this.isLoading = false;
      }
    });
  }

  get filteredProducts(): Product[] {
    return this.showForChildrenOnly
      ? this.products.filter(product => product.forChildren)
      : this.products;
  }
}