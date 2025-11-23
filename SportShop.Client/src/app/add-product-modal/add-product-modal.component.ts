import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Product {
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
  selector: 'app-add-product-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="close()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h3>Добавить товар</h3>
        <form #form="ngForm" (ngSubmit)="onSubmit()">
          <input type="text" [(ngModel)]="product.name" name="name" placeholder="Название" required>
          <input type="number" [(ngModel)]="product.price" name="price" placeholder="Цена" required>
          <button type="submit" [disabled]="!form.valid">Добавить</button>
          <button type="button" (click)="close()">Отмена</button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0; 
      background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center;
    }
    .modal-content {
      background: white; padding: 20px; border-radius: 8px; max-width: 400px; width: 100%;
    }
  `]
})
export class AddProductModalComponent {
  @Output() closed = new EventEmitter<void>();
  @Output() productAdded = new EventEmitter<Product>();

  product: Product = {
    id: 0, name: '', price: 0, image: '', color: '', forChildren: false, sport1: '', sport2: '', sport3: ''
  };

  onSubmit() {
    this.productAdded.emit(this.product);
    this.close();
  }

  close() {
    this.closed.emit();
  }
}