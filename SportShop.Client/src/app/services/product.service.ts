import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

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

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'https://localhost:7000/api/products';

  constructor(private http: HttpClient) { }

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Ошибка загрузки товаров:', error);
        return throwError(() => new Error('Не удалось загрузить товары'));
      })
    );
  }

  createProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product).pipe(
      catchError(error => {
        console.error('Ошибка создания товара:', error);
        return throwError(() => new Error('Не удалось создать товар'));
      })
    );
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Ошибка удаления товара:', error);
        return throwError(() => new Error('Не удалось удалить товар'));
      })
    );
  }
}