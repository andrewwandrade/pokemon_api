import { randomUUID } from 'node:crypto';
import { IPokemonRepository } from '@domain/repositories/IPokemonRepository';
import { Pokemon } from '@domain/entities/pokemon';

export class InMemoryPokemonRepository implements IPokemonRepository {
  public items: Pokemon[] = [];

  async findAll(type?: string): Promise<Pokemon[]> {
    if (!type) return [...this.items];

    const wanted = type.trim().toLowerCase();
    return this.items.filter((p) => p.type.includes(wanted));
  }

  async findById(id: string): Promise<Pokemon | null> {
    return this.items.find((p) => p.id === id) ?? null;
  }

  async findByName(name: string): Promise<Pokemon | null> {
    const wanted = name.trim().toLowerCase();
    return this.items.find((p) => p.name.toLowerCase() === wanted) ?? null;
  }

  async create(data: Omit<Pokemon, 'id'>): Promise<Pokemon> {
    const pokemon: Pokemon = {
      id: randomUUID(),
      name: data.name,
      type: [...data.type],
      height: data.height,
      weight: data.weight,
    };
    this.items.push(pokemon);
    return { ...pokemon };
  }

  async update(id: string, data: Partial<Pokemon>): Promise<Pokemon | null> {
    const pokemon = this.items.find((p) => p.id === id);
    if (!pokemon) return null;

    if (data.name !== undefined) pokemon.name = data.name;
    if (data.type !== undefined) pokemon.type = [...data.type];
    if (data.height !== undefined) pokemon.height = data.height;
    if (data.weight !== undefined) pokemon.weight = data.weight;

    return { ...pokemon };
  }

  async delete(id: string): Promise<boolean> {
    const before = this.items.length;
    this.items = this.items.filter((p) => p.id !== id);
    return this.items.length < before;
  }
}