import { CarFront, ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../../../shared/components'
import { formatCurrency } from '../../../shared/utils'
import type { Vehicle } from '../../vehicles/models'

type AvailableVehiclesCarouselProps = {
  vehicles: Vehicle[]
}

export function AvailableVehiclesCarousel({ vehicles }: AvailableVehiclesCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null)

  const scroll = (direction: 'left' | 'right') => {
    carouselRef.current?.scrollBy({
      behavior: 'smooth',
      left: direction === 'left' ? -360 : 360,
    })
  }

  if (vehicles.length === 0) {
    return null
  }

  return (
    <section className="available-carousel" aria-labelledby="available-carousel-title">
      <div className="available-carousel__header">
        <div>
          <span className="eyebrow">Disponiveis agora</span>
          <h2 id="available-carousel-title">Carros prontos para locacao ou venda</h2>
        </div>
      </div>

      <div className="available-carousel__viewport">
        <button aria-label="Ver carros anteriores" className="available-carousel__arrow available-carousel__arrow--left" onClick={() => scroll('left')} type="button">
          <ChevronLeft aria-hidden="true" size={22} />
        </button>

        <div className="available-carousel__track" ref={carouselRef}>
          {vehicles.map((vehicle) => (
            <article className="available-vehicle-card" key={vehicle.id}>
              <div className="available-vehicle-card__media">
                {vehicle.imageUrl ? (
                  <img src={vehicle.imageUrl} alt={vehicle.model} />
                ) : (
                  <CarFront aria-hidden="true" size={48} />
                )}
              </div>
              <div className="available-vehicle-card__body">
                <div className="available-vehicle-card__title">
                  <div>
                    <h3>{vehicle.model}</h3>
                    <p>{vehicle.manufacturer} - {vehicle.year}</p>
                  </div>
                  <StatusBadge tone="success">Disponivel</StatusBadge>
                </div>
                <dl>
                  <div>
                    <dt>Venda</dt>
                    <dd>{formatCurrency(vehicle.salePrice)}</dd>
                  </div>
                  <div>
                    <dt>KM</dt>
                    <dd>{vehicle.mileage.toLocaleString('pt-BR')}</dd>
                  </div>
                </dl>
                <Link to="/veiculos">Ver no catalogo</Link>
              </div>
            </article>
          ))}
        </div>

        <button aria-label="Ver proximos carros" className="available-carousel__arrow available-carousel__arrow--right" onClick={() => scroll('right')} type="button">
          <ChevronRight aria-hidden="true" size={22} />
        </button>
      </div>
    </section>
  )
}
