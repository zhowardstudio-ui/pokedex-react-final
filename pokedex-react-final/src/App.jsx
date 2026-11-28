import { useEffect, useMemo, useState } from 'react'
import backIcon from './assets/back-to-home.svg'
import chevronLeft from './assets/chevron_left.svg'
import chevronRight from './assets/chevron_right.svg'
import crossIcon from './assets/cross.svg'
import heightIcon from './assets/height.svg'
import pokedexIcon from './assets/pokedex.svg'
import pokemonLetters from './assets/pokemonletters.svg'
import searchIcon from './assets/search.svg'
import sortingIcon from './assets/sorting.svg'
import weightIcon from './assets/weight.svg'
import './App.css'

const MAX_POKEMON = 151
const SKELETON_CARD_COUNT = 12

const TYPE_COLORS = {
  normal: '#A8A878',
  fire: '#F08030',
  water: '#6890F0',
  electric: '#F8D030',
  grass: '#78C850',
  ice: '#98D8D8',
  fighting: '#C03028',
  poison: '#A040A0',
  ground: '#E0C068',
  flying: '#A890F0',
  psychic: '#F85888',
  bug: '#A8B820',
  rock: '#B8A038',
  ghost: '#705898',
  dragon: '#7038F8',
  dark: '#705848',
  steel: '#B8B8D0',
  fairy: '#EE99AC',
}

const STAT_NAMES = {
  hp: 'HP',
  attack: 'ATK',
  defense: 'DEF',
  'special-attack': 'SATK',
  'special-defense': 'SDEF',
  speed: 'SPD',
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
}

function getPokemonId(pokemon) {
  return pokemon.url.split('/').filter(Boolean).pop()
}

function PokemonList({ onOpenPokemon }) {
  const [pokemons, setPokemons] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('number')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadPokemons() {
      try {
        const response = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=${MAX_POKEMON}`,
        )
        const data = await response.json()
        const details = await Promise.all(
          data.results.map(async (pokemon) => {
            const detailResponse = await fetch(pokemon.url)
            const detail = await detailResponse.json()
            return {
              ...pokemon,
              primaryType: detail.types[0]?.type.name ?? 'unknown',
            }
          }),
        )
        if (!cancelled) setPokemons(details)
      } catch (error) {
        console.error('Could not load Pokémon:', error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadPokemons()
    return () => {
      cancelled = true
    }
  }, [])

  const filteredPokemons = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    let filtered = [...pokemons]

    if (term) {
      if (filter === 'name') {
        filtered = filtered.filter((pokemon) =>
          pokemon.name.toLowerCase().startsWith(term),
        )
      } else if (filter === 'type') {
        filtered = filtered.filter((pokemon) =>
          pokemon.primaryType.toLowerCase().startsWith(term),
        )
      } else {
        filtered = filtered.filter((pokemon) => {
          const id = getPokemonId(pokemon)
          return id.startsWith(term) || pokemon.name.toLowerCase().startsWith(term)
        })
      }
    }

    if (filter === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name))
    } else if (filter === 'type') {
      filtered.sort(
        (a, b) =>
          a.primaryType.localeCompare(b.primaryType) ||
          a.name.localeCompare(b.name),
      )
    }

    return filtered
  }, [filter, pokemons, searchTerm])

  useEffect(() => {
    document.title = 'Pokédex'
  }, [])

  return (
    <main className={`main${filtersOpen ? ' filter-wrapper-overlay' : ''}`}>
      <header className="header home">
        <div className="container">
          <div className="logo-wrapper">
            <img src={pokemonLetters} alt="Pokémon" />
            <h1>
              Pokédex <br /> powered by: PokémonApi
            </h1>
          </div>
          <div className="search-wrapper">
            <div className="search-wrap">
              <img src={searchIcon} alt="" className="search-icon" />
              <input
                type="text"
                className="search-input body3-fonts"
                placeholder="Search"
                id="search-input"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              {searchTerm && (
                <img
                  src={crossIcon}
                  alt="Clear search"
                  className="search-close-icon search-close-icon-visible"
                  onClick={() => setSearchTerm('')}
                />
              )}
            </div>
            <div className="sort-wrapper">
              <button
                type="button"
                className="sort-wrap"
                aria-label="Sort Pokémon"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((open) => !open)}
              >
                <img src={sortingIcon} alt="" className="sort-icon" />
              </button>
              <div
                className={`filter-wrapper${filtersOpen ? ' filter-wrapper-open' : ''}`}
              >
                <p className="body2-fonts">Sort by:</p>
                <div className="filter-wrap">
                  {[
                    ['number', 'Number'],
                    ['name', 'Name'],
                    ['type', 'Type'],
                  ].map(([value, label]) => (
                    <div key={value}>
                      <input
                        type="radio"
                        id={value}
                        name="filters"
                        value={value}
                        checked={filter === value}
                        onChange={() => setFilter(value)}
                      />
                      <label htmlFor={value} className="body3-fonts">
                        {label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="pokemon-list">
        <div className="container">
          {loading ? (
            <div
              className="list-wrapper skeleton-list"
              role="status"
              aria-label="Loading Pokémon"
            >
              {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
                <div className="skeleton-card" key={index} aria-hidden="true">
                  <span className="skeleton-number" />
                  <span className="skeleton-image" />
                  <span className="skeleton-name" />
                </div>
              ))}
            </div>
          ) : (
            <div className="list-wrapper">
              {filteredPokemons.map((pokemon) => {
                const id = getPokemonId(pokemon)
                return (
                  <button
                    type="button"
                    className="list-item"
                    key={pokemon.name}
                    onClick={() => onOpenPokemon(id)}
                  >
                    <div className="number-wrap">
                      <p className="caption-fonts">#{id}</p>
                    </div>
                    <div className="img-wrap">
                      <img
                        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/${id}.svg`}
                        alt={pokemon.name}
                      />
                    </div>
                    <div className="name-wrap">
                      <p className="body3-fonts">#{pokemon.name}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
        {filteredPokemons.length === 0 && !loading && (
          <div id="not-found-message">Pokemon not found</div>
        )}
      </section>

      <footer>
        <div className="footer-container">
          <h4>Powered by: PokémonApi</h4>
        </div>
      </footer>
    </main>
  )
}

function PokemonDetail({ pokemonId, onBack, onNavigate }) {
  const [pokemon, setPokemon] = useState(null)
  const [species, setSpecies] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadPokemon() {
      setLoading(true)
      try {
        const [pokemonResponse, speciesResponse] = await Promise.all([
          fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`),
          fetch(`https://pokeapi.co/api/v2/pokemon-species/${pokemonId}`),
        ])
        const [pokemonData, speciesData] = await Promise.all([
          pokemonResponse.json(),
          speciesResponse.json(),
        ])
        if (!cancelled) {
          setPokemon(pokemonData)
          setSpecies(speciesData)
        }
      } catch (error) {
        console.error('An error occurred while fetching Pokémon data:', error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadPokemon()
    return () => {
      cancelled = true
    }
  }, [pokemonId])

  useEffect(() => {
    if (pokemon) document.title = capitalize(pokemon.name)
  }, [pokemon])

  if (loading) {
    return (
      <main className="main detail-main">
        <p className="loading-message detail-loading">Loading Pokémon...</p>
      </main>
    )
  }

  if (!pokemon) {
    return (
      <main className="main detail-main">
        <p className="loading-message detail-loading">Pokemon not found</p>
        <button type="button" onClick={onBack}>
          Back to list
        </button>
      </main>
    )
  }

  const mainType = pokemon.types[0].type.name
  const typeColor = TYPE_COLORS[mainType] ?? '#A8A878'
  const flavorEntry = species?.flavor_text_entries.find(
    (entry) => entry.language.name === 'en',
  )
  const flavorText = flavorEntry?.flavor_text.replace(/\f/g, ' ') ?? ''

  return (
    <main
      className="detail-main main"
      style={{
        backgroundColor: typeColor,
        '--pokemon-type-color': typeColor,
      }}
    >
      <header className="header">
        <div className="header-wrapper">
          <div className="header-wrap">
            <button type="button" className="back-btn-wrap" onClick={onBack}>
              <img src={backIcon} alt="Back to list" className="back-btn" />
            </button>
            <div className="name-wrap">
              <h1 className="name">{capitalize(pokemon.name)}</h1>
            </div>
          </div>
          <div className="pokemon-id-wrap">
            <p className="body2-fonts">
              #{String(pokemon.id).padStart(3, '0')}
            </p>
          </div>
        </div>
      </header>

      <div className="featured-img">
        {pokemon.id > 1 && (
          <button
            type="button"
            className="arrow left-arrow"
            aria-label="Previous Pokémon"
            onClick={() => onNavigate(pokemon.id - 1)}
          >
            <img src={chevronLeft} alt="" />
          </button>
        )}
        <div className="detail-img-wrapper">
          <img
            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/${pokemon.id}.svg`}
            alt={pokemon.name}
          />
        </div>
        {pokemon.id < MAX_POKEMON && (
          <button
            type="button"
            className="arrow right-arrow"
            aria-label="Next Pokémon"
            onClick={() => onNavigate(pokemon.id + 1)}
          >
            <img src={chevronRight} alt="" />
          </button>
        )}
      </div>

      <div className="detail-card-detail-wrapper">
        <div className="power-wrapper">
          {pokemon.types.map(({ type }) => (
            <p
              key={type.name}
              className={`body3-fonts type ${type.name}`}
              style={{ backgroundColor: TYPE_COLORS[type.name] ?? typeColor }}
            >
              {type.name}
            </p>
          ))}
        </div>
        <p className="body2-fonts about-text">About</p>
        <div className="pokemon-detail-wrapper">
          <div className="pokemon-detail-wrap">
            <div className="pokemon-detail">
              <img src={weightIcon} alt="" />
              <p className="body3-fonts weight">{pokemon.weight / 10}kg</p>
            </div>
            <p className="caption-fonts">Weight</p>
          </div>
          <div className="pokemon-detail-wrap">
            <div className="pokemon-detail">
              <img src={heightIcon} alt="" className="straighten" />
              <p className="body3-fonts height">{pokemon.height / 10}m</p>
            </div>
            <p className="caption-fonts">Height</p>
          </div>
          <div className="pokemon-detail-wrap">
            <div className="pokemon-detail move">
              {pokemon.abilities.map(({ ability }) => (
                <p key={ability.name} className="body3-fonts">
                  {ability.name}
                </p>
              ))}
            </div>
            <p className="caption-fonts">Move</p>
          </div>
        </div>
        <p className="body3-fonts pokemon-description">{flavorText}</p>
        <p className="body2-fonts about-text">Base Stats</p>
        <div className="stats-wrapper">
          {pokemon.stats.map(({ stat, base_stat: baseStat }) => (
            <div className="stats-wrap" key={stat.name}>
              <p className="body3-fonts stats" style={{ color: typeColor }}>
                {STAT_NAMES[stat.name] ?? stat.name}
              </p>
              <p className="body3-fonts">{String(baseStat).padStart(3, '0')}</p>
              <progress
                value={baseStat}
                max="100"
                className="progress-bar"
                style={{
                  accentColor: typeColor,
                  '--pokemon-type-color': typeColor,
                }}
              />
            </div>
          ))}
        </div>
      </div>
      <img src={pokedexIcon} alt="" className="detail-bg" />
    </main>
  )
}

function getPokemonIdFromUrl() {
  const id = Number(new URLSearchParams(window.location.search).get('id'))
  return id >= 1 && id <= MAX_POKEMON ? id : null
}

function App() {
  const [pokemonId, setPokemonId] = useState(getPokemonIdFromUrl)

  useEffect(() => {
    const handlePopState = () => setPokemonId(getPokemonIdFromUrl())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  function openPokemon(id) {
    const url = new URL(window.location.href)
    url.searchParams.set('id', id)
    window.history.pushState({}, '', url)
    setPokemonId(Number(id))
  }

  function backToList() {
    const url = new URL(window.location.href)
    url.searchParams.delete('id')
    window.history.pushState({}, '', url)
    setPokemonId(null)
  }

  return pokemonId ? (
    <PokemonDetail
      pokemonId={pokemonId}
      onBack={backToList}
      onNavigate={(id) => openPokemon(id)}
    />
  ) : (
    <PokemonList onOpenPokemon={openPokemon} />
  )
}

export default App
