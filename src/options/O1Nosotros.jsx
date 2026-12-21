import { FINCA } from '../data';
import { Reveal } from '../components/shared';
import Ico from './O1Icons';

/* "Quiénes somos": resumido del documento de Verdely. */
const PILARES = [
  ['brote', 'Productores directos', 'Participamos en cada etapa: propagación, injertación, desarrollo y preparación de cada árbol para la venta.'],
  ['mision', 'Nuestra misión', 'Producir árboles frutales de calidad, con buen desarrollo, para que se establezcan cultivos frutales en hogares, fincas y proyectos productivos.'],
  ['vision', 'Nuestra visión', 'Ser un vivero familiar reconocido por la calidad de sus árboles y la confianza de sus clientes, aportando a la fruticultura nacional.'],
  ['compromiso', 'Nuestro compromiso', 'Te asesoramos para escoger las variedades según lo que necesitas, con confianza, responsabilidad y conocimiento.'],
];

export default function O1Nosotros() {
  return (
    <section id="nosotros" className="o1-ns"><div className="wrap o1-nsg">
      <div className="o1-nsp">
        <Reveal className="o1-nsa"><img src={FINCA[0]} alt="Plantas en el vivero Verdely" loading="lazy" /></Reveal>
        <Reveal delay={0.15} className="o1-nsb"><img src={FINCA[8]} alt="Injertos en la finca" loading="lazy" /></Reveal>
        <Reveal delay={0.3} className="o1-nsc"><b>100 %</b><span>producción propia, de la semilla al injerto</span></Reveal>
      </div>
      <div>
        <Reveal><span className="o1-k">Quiénes somos</span></Reveal>
        <Reveal as="h2">Somos <em>productores</em>, no intermediarios</Reveal>
        <Reveal as="p" className="lead">Vivero Verdely nace del esfuerzo y el espíritu emprendedor de una familia que encontró en los árboles frutales una forma de crecer. Desde Tres Ríos de Volcán, en Buenos Aires de Puntarenas, producimos cada árbol nosotros mismos y lo llevamos a diferentes regiones del país.</Reveal>
        <Reveal as="p" className="o1-nsq">Detrás de cada árbol hay trabajo familiar y el compromiso de que siembres hoy y coseches en el futuro.</Reveal>
        <div className="o1-nsl">{PILARES.map(([ic, t, d], i) => (
          <Reveal key={t} delay={i * 0.08} className="o1-nsi"><i><Ico n={ic} /></i><div><b>{t}</b><span>{d}</span></div></Reveal>
        ))}</div>
      </div>
    </div></section>
  );
}
