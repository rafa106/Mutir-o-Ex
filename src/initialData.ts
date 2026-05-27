import { Region, City, Mutirao } from './types';

export const initialRegions: Region[] = [
  {
    id: 'south-america',
    name: 'América do Sul',
    description: 'Ações de reflorestamento, hortas urbanas e redes de solidariedade no continente sul-americano.',
    iconName: 'Globe2'
  },
  {
    id: 'north-america',
    name: 'América do Norte',
    description: 'Iniciativas sustentáveis, reciclagem eletrônica e apoio comunitário em grandes metrópoles.',
    iconName: 'Compass'
  },
  {
    id: 'europe',
    name: 'Europa',
    description: 'Revitalização de espaços públicos degradados, conservação histórica e compostagem urbana coletiva.',
    iconName: 'MapPin'
  },
  {
    id: 'africa',
    name: 'África',
    description: 'Projetos voltados à segurança alimentar, captação de água e educação comunitária integrada.',
    iconName: 'Sparkles'
  },
  {
    id: 'asia-oceania',
    name: 'Ásia e Oceania',
    description: 'Tecnologia solidária, conservação marinha em barreira de corais e jardins zen coletivos.',
    iconName: 'Layers'
  }
];

export const initialCities: City[] = [
  // South America
  {
    id: 'sao-paulo',
    regionId: 'south-america',
    name: 'São Paulo',
    country: 'Brasil',
    description: 'A maior cidade da América do Sul, com forte movimento de hortas comunitárias e coletivos de grafite social.',
    imageUrl: 'https://images.unsplash.com/photo-1543087903-1ac2ec7aa8c5?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: -23.5505, lng: -46.6333 }
  },
  {
    id: 'rio-de-janeiro',
    regionId: 'south-america',
    name: 'Rio de Janeiro',
    country: 'Brasil',
    description: 'Projetos marcados pela limpeza das praias, reflorestamento de encostas e inclusão cultural nas encostas.',
    imageUrl: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: -22.9068, lng: -43.1729 }
  },
  {
    id: 'buenos-aires',
    regionId: 'south-america',
    name: 'Buenos Aires',
    country: 'Argentina',
    description: 'Movimentos de reciclagem urbana e bibliotecas coletivas nos bairros históricos.',
    imageUrl: 'https://images.unsplash.com/photo-1589909202802-8f4aadce1849?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: -34.6037, lng: -58.3816 }
  },
  // North America
  {
    id: 'new-york',
    regionId: 'north-america',
    name: 'Nova York',
    country: 'Estados Unidos',
    description: 'Sistemas de compostagem em coberturas (rooftops) e bancos de alimentos nos bairros de periferia.',
    imageUrl: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 40.7128, lng: -74.0060 }
  },
  {
    id: 'mexico-city',
    regionId: 'north-america',
    name: 'Cidade do México',
    country: 'México',
    description: 'Preservação de canais em Xochimilco e reabilitação de praças com murais históricos públicos.',
    imageUrl: 'https://images.unsplash.com/photo-1585464214719-4e15b1ad9f90?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 19.4326, lng: -99.1332 }
  },
  // Europe
  {
    id: 'lisboa',
    regionId: 'europe',
    name: 'Lisboa',
    country: 'Portugal',
    description: 'Ações de limpeza do Rio Tejo, hortas urbanas tradicionais e distribuição de sopas comunitárias.',
    imageUrl: 'https://images.unsplash.com/photo-1509840841025-9088ba78a826?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 38.7223, lng: -9.1393 }
  },
  {
    id: 'berlin',
    regionId: 'europe',
    name: 'Berlim',
    country: 'Alemanha',
    description: 'Espaços reaproveitados (como o aeroporto de Tempelhof) voltados à agroecologia e ativismo verde comunitário.',
    imageUrl: 'https://images.unsplash.com/photo-1599946347371-68eb71b16afc?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 52.5200, lng: 13.4050 }
  }
];

export const initialMutiroes: Mutirao[] = [
  {
    id: 'm1',
    cityId: 'sao-paulo',
    title: 'Plantio Geral e Mutirão Eco-Cultural na Brasilândia',
    description: 'Vamos plantar mais de 100 mudas de árvores nativas da Mata Atlântica e produzir uma horta medicinal suspensa com os moradores. Ao final realizaremos uma roda de conversa ecológica.',
    category: 'Environment',
    date: '2026-06-15',
    time: '08:30',
    locationName: 'Praça Cultural da Brasilândia (próximo à escola estadual)',
    organizer: 'Coletivo EX São Paulo Verde',
    contact: 'contato@ex.tv.br / (11) 98888-0021',
    participantsCount: 34,
    maxParticipants: 50,
    coordinates: { lat: -23.4699, lng: -46.6999 }
  },
  {
    id: 'm2',
    cityId: 'sao-paulo',
    title: 'Cozinha Solidária do Centro - Preparação de Marmitas',
    description: 'Arrecadação e preparo comunitário de refeições nutritivas de forma gratuita para pessoas em situação de alta vulnerabilidade social na região da Luz.',
    category: 'Solidarity',
    date: '2026-06-02',
    time: '11:00',
    locationName: 'Galpão Social Aliança Viva, Rua Helvétia, 450',
    organizer: 'Mãos Sem Fronteiras SP',
    contact: 'contato@ex.tv.br',
    participantsCount: 18,
    maxParticipants: 25,
    coordinates: { lat: -23.5358, lng: -46.6393 }
  },
  {
    id: 'm3',
    cityId: 'rio-de-janeiro',
    title: 'Limpeza de Microlixos e Educação Ambiental na Praia Vermelha',
    description: 'Mutirão dedicado à coleta de microplásticos, bitucas de cigarro e resíduos metálicos na areia. Contaremos com biólogos voluntários dando explicações ao público sobre preservação.',
    category: 'Environment',
    date: '2026-06-18',
    time: '07:00',
    locationName: 'Ponto de Encontro: Próximo à estátua de Chopin, Praia Vermelha',
    organizer: 'Coletivo EcoGuanabara & EX Rio',
    contact: 'rio@ex.tv.br',
    participantsCount: 45,
    maxParticipants: 80,
    coordinates: { lat: -22.9556, lng: -43.1648 }
  },
  {
    id: 'm4',
    cityId: 'rio-de-janeiro',
    title: 'Pintura Social e Biblioteca Livre no Morro dos Prazeres',
    description: 'Vamos pintar fachadas deterioradas de moradia comunitária de idosos e organizar o novo quiosque de empréstimo de livros comunitários.',
    category: 'Urban',
    date: '2026-06-25',
    time: '09:00',
    locationName: 'Quadra de Esportes do Morro dos Prazeres, Santa Teresa',
    organizer: 'Favela Viva Coletivo',
    contact: 'contato@favelaviva.org',
    participantsCount: 12,
    maxParticipants: 20,
    coordinates: { lat: -22.9392, lng: -43.2014 }
  },
  {
    id: 'm5',
    cityId: 'lisboa',
    title: 'Manutenção da Horta Urbana Social em Alvalade',
    description: 'Remoção de ervas daninhas, compostagem natural e colheita coletiva de legumes que serão destinados a asilos do bairro.',
    category: 'Environment',
    date: '2026-06-10',
    time: '15:00',
    locationName: 'Horta do Bairro de Alvalade, Rua dos Plátanos',
    organizer: 'Lisboa Sustentável AC',
    contact: 'lisboa@sustentavel.pt',
    participantsCount: 9,
    maxParticipants: 15,
    coordinates: { lat: 38.7562, lng: -9.1417 }
  },
  {
    id: 'm6',
    cityId: 'new-york',
    title: 'Rooftop Soil & Seeding volunteer action in Queens',
    description: 'Prepare organic soil beds, plant tomato and herb seeds on the rooftop garden. The harvest is donated directly to Queens local pantries.',
    category: 'Solidarity',
    date: '2026-06-20',
    time: '10:00',
    locationName: 'Queens Community Rooftop Hub, Jackson Ave',
    organizer: 'GreenQueens Solidarity Group',
    contact: 'info@greenqueens.org',
    participantsCount: 22,
    maxParticipants: 30,
    coordinates: { lat: 40.7489, lng: -73.9401 }
  }
];
