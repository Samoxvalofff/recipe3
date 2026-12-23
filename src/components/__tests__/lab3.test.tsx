import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Recipe } from '@/lib/schemas/recipe';
import { RecipeCard } from '@/components/RecipeCard';
import { RecipeFormModal } from '@/components/RecipeFormModal';

const createRecipeActionMock = vi.fn();
const updateRecipeActionMock = vi.fn();

vi.mock('@/actions/recipes', () => ({
  createRecipeAction: (...args: unknown[]) => createRecipeActionMock(...args),
  updateRecipeAction: (...args: unknown[]) => updateRecipeActionMock(...args),
}));

const addLocalCreatedMock = vi.fn();
const upsertOverrideMock = vi.fn();

vi.mock('@/store/useRecipesStore', () => ({
  useRecipesStore: (selector: (s: {
    addLocalCreated: typeof addLocalCreatedMock;
    upsertOverride: typeof upsertOverrideMock;
  }) => unknown) =>
    selector({
      addLocalCreated: addLocalCreatedMock,
      upsertOverride: upsertOverrideMock,
    }),
}));

const sampleRecipe: Recipe = {
  id: 1,
  name: 'Classic Margherita Pizza',
  cuisine: 'Italian',
  prepTimeMinutes: 20,
  ingredients: ['Pizza dough', 'Tomato sauce', 'Mozzarella'],
};

describe('Lab 3 component tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('1. отображает переданные данные карточки', () => {
    render(
      <RecipeCard
        recipe={sampleRecipe}
        canDelete={false}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Classic Margherita Pizza')).toBeInTheDocument();
    expect(screen.getByText(/Italian/i)).toBeInTheDocument();
    expect(screen.getByText(/20/)).toBeInTheDocument();
  });

  it('2. обычный пользователь не видит кнопку удаления', () => {
    render(
      <RecipeCard
        recipe={sampleRecipe}
        canDelete={false}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: /удалить/i })).not.toBeInTheDocument();
  });

  it('3. администратор видит кнопку удаления и может её вызвать', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    render(
      <RecipeCard
        recipe={sampleRecipe}
        canDelete={true}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />
    );

    const deleteBtn = screen.getByRole('button', { name: /удалить/i });
    await user.click(deleteBtn);

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(sampleRecipe.id);
  });

  it('4. форма показывает сообщение при неверном вводе', async () => {
    const user = userEvent.setup();

    render(
      <RecipeFormModal
        isOpen={true}
        editingRecipe={null}
        onClose={vi.fn()}
      />
    );

    const nameInput = screen.getByLabelText(/название блюда/i);
    await user.clear(nameInput);
    await user.type(nameInput, '   ');

    await user.click(screen.getByRole('button', { name: /сохранить/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/введите название блюда/i);
    expect(createRecipeActionMock).not.toHaveBeenCalled();
  });

  it('5. форма вызывает обработчик при корректном вводе', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    createRecipeActionMock.mockResolvedValue({
      ok: true,
      data: {
        id: 101,
        name: 'Pasta Carbonara',
        cuisine: 'Italian',
        prepTimeMinutes: 25,
        ingredients: ['Spaghetti', 'Eggs', 'Parmesan'],
      },
    });

    render(
      <RecipeFormModal
        isOpen={true}
        editingRecipe={null}
        onClose={onClose}
      />
    );

    await user.type(screen.getByLabelText(/название блюда/i), 'Pasta Carbonara');
    await user.type(screen.getByLabelText(/кухня/i), 'Italian');
    await user.clear(screen.getByLabelText(/время приготовления/i));
    await user.type(screen.getByLabelText(/время приготовления/i), '25');
    await user.type(
      screen.getByLabelText(/ингредиенты/i),
      'Spaghetti, Eggs, Parmesan'
    );

    await user.click(screen.getByRole('button', { name: /сохранить/i }));

    await waitFor(() => {
      expect(createRecipeActionMock).toHaveBeenCalledTimes(1);
      expect(addLocalCreatedMock).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});