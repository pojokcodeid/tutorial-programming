package service

import (
	"context"
	"errors"
	"testing"

	"example.com/gin-api/internal/apperr"
	"example.com/gin-api/internal/model"
	"example.com/gin-api/internal/repository"
)

// mockProductRepo adalah fake ProductRepository untuk test service
// tanpa database.
type mockProductRepo struct {
	createFn func(ctx context.Context, p *model.Product) error
	findFn   func(ctx context.Context, id int64) (*model.Product, error)
	listFn   func(ctx context.Context, f repository.ProductFilter) ([]model.Product, error)
	countFn  func(ctx context.Context, f repository.ProductFilter) (int64, error)
	updateFn func(ctx context.Context, p *model.Product) error
	deleteFn func(ctx context.Context, id int64) error
}

func (m *mockProductRepo) Create(ctx context.Context, p *model.Product) error {
	return m.createFn(ctx, p)
}
func (m *mockProductRepo) FindByID(ctx context.Context, id int64) (*model.Product, error) {
	return m.findFn(ctx, id)
}
func (m *mockProductRepo) List(ctx context.Context, f repository.ProductFilter) ([]model.Product, error) {
	return m.listFn(ctx, f)
}
func (m *mockProductRepo) Count(ctx context.Context, f repository.ProductFilter) (int64, error) {
	return m.countFn(ctx, f)
}
func (m *mockProductRepo) Update(ctx context.Context, p *model.Product) error {
	return m.updateFn(ctx, p)
}
func (m *mockProductRepo) UpdateImage(ctx context.Context, id int64, url string) error {
	return nil
}
func (m *mockProductRepo) Delete(ctx context.Context, id int64) error { return m.deleteFn(ctx, id) }

func TestProductService_Create_ValidatesPrice(t *testing.T) {
	repo := &mockProductRepo{
		createFn: func(ctx context.Context, p *model.Product) error { return nil },
	}
	svc := NewProductService(repo)

	_, err := svc.Create(context.Background(), 1, model.Product{
		Name: "Laptop", Price: 0, Status: "active",
	})
	if !errors.Is(err, apperr.ErrValidation) {
		t.Fatalf("err = %v, want ErrValidation", err)
	}
}

func TestProductService_Get_NotFound(t *testing.T) {
	repo := &mockProductRepo{
		findFn: func(ctx context.Context, id int64) (*model.Product, error) {
			return nil, repository.ErrNotFound
		},
	}
	svc := NewProductService(repo)

	_, err := svc.Get(context.Background(), 404)
	if !errors.Is(err, apperr.ErrNotFound) {
		t.Fatalf("err = %v, want ErrNotFound", err)
	}
}

// TestProductService_List_NormalizesPagination memastikan page/limit
// selalu dibatasi dengan benar (anti abuse query ekstrem).
func TestProductService_List_NormalizesPagination(t *testing.T) {
	var got repository.ProductFilter
	repo := &mockProductRepo{
		listFn: func(ctx context.Context, f repository.ProductFilter) ([]model.Product, error) {
			got = f
			return []model.Product{}, nil
		},
		countFn: func(ctx context.Context, f repository.ProductFilter) (int64, error) { return 0, nil },
	}
	svc := NewProductService(repo)

	// page negatif & limit 10000 → dinormalkan.
	if _, err := svc.List(context.Background(), repository.ProductFilter{}, -5, 10000); err != nil {
		t.Fatalf("List: %v", err)
	}
	if got.Limit != 20 {
		t.Fatalf("limit = %d, want 20", got.Limit)
	}
	if got.Offset != 0 { // page -5 → 1 → offset 0
		t.Fatalf("offset = %d, want 0", got.Offset)
	}
}

func TestProductService_Delete_NotFound(t *testing.T) {
	repo := &mockProductRepo{
		deleteFn: func(ctx context.Context, id int64) error { return repository.ErrNotFound },
	}
	svc := NewProductService(repo)

	err := svc.Delete(context.Background(), 7)
	if !errors.Is(err, apperr.ErrNotFound) {
		t.Fatalf("err = %v, want ErrNotFound", err)
	}
}
