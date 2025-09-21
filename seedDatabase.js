import { initializeApp } from "firebase/app";
import { getDatabase, ref, set } from "firebase/database";

// Configuration Firebase (⚠️ vérifie bien ta databaseURL)
const firebaseConfig = {
  apiKey: "AIzaSyCEsZ4YnDrKLuYNOVevcX387Sx9vuEFXxg",
  authDomain: "locationmaison-8238c.firebaseapp.com",
  databaseURL: "https://locationmaison-8238c-default-rtdb.firebaseio.com",
  projectId: "locationmaison-8238c",
  storageBucket: "locationmaison-8238c.appspot.com",
  messagingSenderId: "836116249211",
  appId: "1:836116249211:web:68e320429b7d9333dd80de",
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Tableau des 30 maisons
const housesData = [
  // 1
  {
    title: "Villa moderne à Cocody",
    description: "Magnifique villa moderne avec piscine et jardin.",
    price: 150000,
    location: "Cocody, Abidjan",
    latitude: 5.3599517,
    longitude: -3.9932516,
    images: [
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600",
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600",
    ],
    amenities: ["Wi-Fi", "Piscine", "Jardin", "Parking sécurisé"],
    available: true,
    ownerId: "owner1",
    ownerName: "Pierre Koffi",
    rating: 4.8,
    reviewsCount: 12,
  },
  // 2
  {
    title: "Appartement de luxe à Plateau",
    description: "Appartement haut de gamme avec vue sur la lagune Ébrié.",
    price: 120000,
    location: "Plateau, Abidjan",
    latitude: 5.3203567,
    longitude: -4.0161074,
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600",
    ],
    amenities: ["Wi-Fi", "Ascenseur", "Vue lagune", "Climatisation"],
    available: true,
    ownerId: "owner2",
    ownerName: "Marie Akissi",
    rating: 4.7,
    reviewsCount: 8,
  },
  // 3
  {
    title: "Maison traditionnelle à Yopougon",
    description: "Authentique maison ivoirienne avec grande cour.",
    price: 75000,
    location: "Yopougon, Abidjan",
    latitude: 5.3249986,
    longitude: -4.1014299,
    images: [
      "https://images.unsplash.com/photo-1588880331179-bc9b93a8cb5e?w=600",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600",
    ],
    amenities: ["Cour spacieuse", "Cuisine extérieure", "Parking"],
    available: true,
    ownerId: "owner3",
    ownerName: "Amadou Bamba",
    rating: 4.3,
    reviewsCount: 15,
  },
  // 4
  {
    title: "Duplex contemporain à Deux-Plateaux",
    description: "Duplex moderne avec terrasse panoramique.",
    price: 135000,
    location: "Deux-Plateaux, Abidjan",
    latitude: 5.3499986,
    longitude: -3.9814299,
    images: [
      "https://images.unsplash.com/photo-1600566753052-d7f2e5623dff?w=600",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600",
    ],
    amenities: ["Terrasse", "Wi-Fi", "Climatisation"],
    available: true,
    ownerId: "owner4",
    ownerName: "Sophie Kouadio",
    rating: 4.6,
    reviewsCount: 9,
  },
  // 5
  {
    title: "Studio meublé à Treichville",
    description: "Studio meublé proche marchés et restaurants.",
    price: 50000,
    location: "Treichville, Abidjan",
    latitude: 5.2939986,
    longitude: -4.0114299,
    images: [
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600",
      "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=600",
    ],
    amenities: ["Meublé", "Wi-Fi", "Climatisation"],
    available: true,
    ownerId: "owner5",
    ownerName: "Paul Assemien",
    rating: 4.2,
    reviewsCount: 11,
  },
  // 6
  {
    title: "Villa avec piscine à Bingerville",
    description: "Villa coloniale avec piscine et jardin tropical.",
    price: 180000,
    location: "Bingerville",
    latitude: 5.3557136,
    longitude: -3.8853777,
    images: [
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=600",
      "https://images.unsplash.com/photo-1605146769289-440113cc3d00?w=600",
    ],
    amenities: ["Piscine", "Wi-Fi", "Cuisine équipée"],
    available: true,
    ownerId: "owner6",
    ownerName: "Henriette Yao",
    rating: 4.9,
    reviewsCount: 7,
  },
  // 7
  {
    title: "Appartement standing à Grand-Bassam",
    description: "Appartement neuf à 5 minutes de la plage.",
    price: 95000,
    location: "Grand-Bassam",
    latitude: 5.2006142,
    longitude: -3.7363794,
    images: [
      "https://images.unsplash.com/photo-1432303492674-642e9d0944b2?w=600",
      "https://images.unsplash.com/photo-1493663284031-b7e3aaa4c4b1?w=600",
    ],
    amenities: ["Proche plage", "Wi-Fi", "Climatisation"],
    available: true,
    ownerId: "owner7",
    ownerName: "Jacques N'Guessan",
    rating: 4.5,
    reviewsCount: 14,
  },
  // 8
  {
    title: "Maison familiale à Bouaké",
    description: "Grande maison spacieuse pour familles nombreuses.",
    price: 85000,
    location: "Bouaké",
    latitude: 7.69,
    longitude: -5.03,
    images: [
      "https://images.unsplash.com/photo-1575517111839-3a3843ee7f5d?w=600",
      "https://images.unsplash.com/photo-1565623006066-82f23c79210b?w=600",
    ],
    amenities: ["4 chambres", "Grand salon", "Jardin"],
    available: true,
    ownerId: "owner8",
    ownerName: "Mamadou Coulibaly",
    rating: 4.4,
    reviewsCount: 6,
  },
  // 9
  {
    title: "Appartement moderne à Korhogo",
    description: "Appartement récent au cœur de la capitale du Nord.",
    price: 65000,
    location: "Korhogo",
    latitude: 9.45,
    longitude: -5.6333333,
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600",
    ],
    amenities: ["Wi-Fi", "Climatisation", "Parking"],
    available: true,
    ownerId: "owner9",
    ownerName: "Fatou Bamba",
    rating: 4.1,
    reviewsCount: 5,
  },
    // 10
  {
    title: "Villa prestige à San Pedro",
    description: "Somptueuse villa avec accès direct à la plage.",
    price: 220000,
    location: "San Pedro",
    latitude: 4.7483333,
    longitude: -6.6361111,
    images: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600",
    ],
    amenities: ["Plage privée", "Piscine", "Climatisation"],
    available: true,
    ownerId: "owner10",
    ownerName: "Jean-Luc Martin",
    rating: 4.9,
    reviewsCount: 18,
  },
  // 11
  {
    title: "Studio économique à Adjamé",
    description: "Studio fonctionnel à prix abordable.",
    price: 40000,
    location: "Adjamé, Abidjan",
    latitude: 5.3599986,
    longitude: -4.0314299,
    images: [
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=600",
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=600",
    ],
    amenities: ["Prix abordable", "Cuisine équipée"],
    available: true,
    ownerId: "owner11",
    ownerName: "Kouassi Amenan",
    rating: 3.9,
    reviewsCount: 22,
  },
  // 12
  {
    title: "Maison contemporaine à Marcory",
    description: "Maison moderne avec architecture innovante.",
    price: 125000,
    location: "Marcory, Abidjan",
    latitude: 5.3099986,
    longitude: -3.9914299,
    images: [
      "https://images.unsplash.com/photo-1605146769289-440113cc3d00?w=600",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600",
    ],
    amenities: ["Wi-Fi", "Parking", "Cuisine équipée"],
    available: true,
    ownerId: "owner12",
    ownerName: "Eric Doumbia",
    rating: 4.5,
    reviewsCount: 13,
  },
  // 13
  {
    title: "Appartement standing à Daloa",
    description: "Bel appartement dans immeuble récent.",
    price: 70000,
    location: "Daloa",
    latitude: 6.8833333,
    longitude: -6.45,
    images: [
      "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=600",
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600",
    ],
    amenities: ["Climatisation", "Parking sécurisé"],
    available: true,
    ownerId: "owner13",
    ownerName: "Albert Soro",
    rating: 4.2,
    reviewsCount: 8,
  },
  // 14
  {
    title: "Villa de charme à Man",
    description: "Villa authentique avec vue sur les montagnes.",
    price: 110000,
    location: "Man",
    latitude: 7.4,
    longitude: -7.55,
    images: [
      "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600",
      "https://images.unsplash.com/photo-1575517111839-3a3843ee7f5d?w=600",
    ],
    amenities: ["Vue montagne", "Jardin", "Climatisation"],
    available: true,
    ownerId: "owner14",
    ownerName: "Danielle Gbato",
    rating: 4.6,
    reviewsCount: 10,
  },
  // 15
  {
    title: "Duplex design à Abobo",
    description: "Duplex réhabilité avec goût.",
    price: 90000,
    location: "Abobo, Abidjan",
    latitude: 5.4299986,
    longitude: -4.0514299,
    images: [
      "https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?w=600",
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=600",
    ],
    amenities: ["Design moderne", "Climatisation"],
    available: true,
    ownerId: "owner15",
    ownerName: "Marc Attey",
    rating: 4.3,
    reviewsCount: 16,
  },
  // 16
  {
    title: "Appartement cosy à Riviera",
    description: "Petit appartement moderne dans quartier chic.",
    price: 80000,
    location: "Riviera, Abidjan",
    latitude: 5.365,
    longitude: -3.975,
    images: [
      "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=600",
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600",
    ],
    amenities: ["Wi-Fi", "Climatisation"],
    available: true,
    ownerId: "owner16",
    ownerName: "Cissé Mariam",
    rating: 4.4,
    reviewsCount: 9,
  },
  // 17
  {
    title: "Villa spacieuse à Cocody Angré",
    description: "Grande villa familiale avec 6 chambres.",
    price: 170000,
    location: "Cocody Angré, Abidjan",
    latitude: 5.394,
    longitude: -3.975,
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600",
      "https://images.unsplash.com/photo-1600573472591-ee6f1ba5d8a5?w=600",
    ],
    amenities: ["Piscine", "Parking", "Climatisation"],
    available: true,
    ownerId: "owner17",
    ownerName: "Yao Adou",
    rating: 4.7,
    reviewsCount: 11,
  },
  // 18
  {
    title: "Maison traditionnelle à Treichville",
    description: "Maison simple proche du marché de Treichville.",
    price: 60000,
    location: "Treichville, Abidjan",
    latitude: 5.293,
    longitude: -4.003,
    images: [
      "https://images.unsplash.com/photo-1572120360610-d971b9d7767c?w=600",
      "https://images.unsplash.com/photo-1549187774-b4e9b0445b06?w=600",
    ],
    amenities: ["Proche commerces", "Cuisine équipée"],
    available: true,
    ownerId: "owner18",
    ownerName: "Kouadio Aimée",
    rating: 4.0,
    reviewsCount: 7,
  },
  // 19
  {
    title: "Villa avec jardin à Assinie",
    description: "Superbe villa balnéaire proche plage d’Assinie.",
    price: 200000,
    location: "Assinie",
    latitude: 5.142,
    longitude: -3.278,
    images: [
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=600",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=600",
    ],
    amenities: ["Piscine", "Proche plage", "Wi-Fi"],
    available: true,
    ownerId: "owner19",
    ownerName: "N'Da Kouassi",
    rating: 4.8,
    reviewsCount: 20,
  },
  // 20
  {
    title: "Appartement simple à Abobo",
    description: "Appartement pratique et économique.",
    price: 45000,
    location: "Abobo, Abidjan",
    latitude: 5.42,
    longitude: -4.05,
    images: [
      "https://images.unsplash.com/photo-1600047509807-ba86143a0c57?w=600",
      "https://images.unsplash.com/photo-1613545326846-1ec7d07b6bdb?w=600",
    ],
    amenities: ["Wi-Fi", "Ventilateur"],
    available: true,
    ownerId: "owner20",
    ownerName: "Fofana Ibrahim",
    rating: 3.8,
    reviewsCount: 5,
  },
  // 21
  {
    title: "Appartement standing à Cocody Danga",
    description: "Bel appartement dans quartier résidentiel.",
    price: 95000,
    location: "Cocody Danga, Abidjan",
    latitude: 5.35,
    longitude: -3.98,
    images: [
      "https://images.unsplash.com/photo-1613977257536-6a4d2a6e28ef?w=600",
      "https://images.unsplash.com/photo-1628745215203-61c86342f3b4?w=600",
    ],
    amenities: ["Wi-Fi", "Climatisation"],
    available: true,
    ownerId: "owner21",
    ownerName: "Loukou Mireille",
    rating: 4.5,
    reviewsCount: 12,
  },
  // 22
  {
    title: "Maison en bordure lagunaire à Bingerville",
    description: "Maison agréable avec vue sur la lagune.",
    price: 140000,
    location: "Bingerville",
    latitude: 5.36,
    longitude: -3.88,
    images: [
      "https://images.unsplash.com/photo-1605276374104-5f73b9e5a9d9?w=600",
      "https://images.unsplash.com/photo-1600585153944-58a2c509112a?w=600",
    ],
    amenities: ["Vue lagune", "Parking", "Climatisation"],
    available: true,
    ownerId: "owner22",
    ownerName: "N'Guessan Claude",
    rating: 4.6,
    reviewsCount: 9,
  },
  // 23
  {
    title: "Appartement étudiant à Angré",
    description: "Studio simple pour étudiants.",
    price: 30000,
    location: "Angré, Abidjan",
    latitude: 5.395,
    longitude: -3.97,
    images: [
      "https://images.unsplash.com/photo-1586105251261-72a756497a12?w=600",
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600",
    ],
    amenities: ["Prix abordable", "Proche université"],
    available: true,
    ownerId: "owner23",
    ownerName: "Zongo Oumar",
    rating: 3.7,
    reviewsCount: 14,
  },
  // 24
  {
    title: "Villa balnéaire à Jacqueville",
    description: "Villa luxueuse en bord de mer.",
    price: 210000,
    location: "Jacqueville",
    latitude: 5.21,
    longitude: -4.42,
    images: [
      "https://images.unsplash.com/photo-1522156373667-4c7234bbd804?w=600",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=600",
    ],
    amenities: ["Piscine", "Plage privée", "Wi-Fi"],
    available: true,
    ownerId: "owner24",
    ownerName: "Akissi Brigitte",
    rating: 4.9,
    reviewsCount: 17,
  },
  // 25
  {
    title: "Appartement fonctionnel à Koumassi",
    description: "Petit appartement pratique et économique.",
    price: 55000,
    location: "Koumassi, Abidjan",
    latitude: 5.295,
    longitude: -3.99,
    images: [
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=600",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=600",
    ],
    amenities: ["Cuisine équipée", "Ventilateur"],
    available: true,
    ownerId: "owner25",
    ownerName: "Tano Firmin",
    rating: 4.1,
    reviewsCount: 6,
  },
  // 26
  {
    title: "Maison familiale à Yamoussoukro",
    description: "Grande maison proche de la basilique.",
    price: 100000,
    location: "Yamoussoukro",
    latitude: 6.818,
    longitude: -5.275,
    images: [
      "https://images.unsplash.com/photo-1613545326846-1ec7d07b6bdb?w=600",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600",
    ],
    amenities: ["Parking", "Jardin"],
    available: true,
    ownerId: "owner26",
    ownerName: "Konan David",
    rating: 4.4,
    reviewsCount: 10,
  },
  // 27
  {
    title: "Appartement simple à Treichville",
    description: "Appartement meublé pour courts séjours.",
    price: 50000,
    location: "Treichville, Abidjan",
    latitude: 5.29,
    longitude: -4.01,
    images: [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600",
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=600",
    ],
    amenities: ["Wi-Fi", "Climatisation"],
    available: true,
    ownerId: "owner27",
    ownerName: "Diomandé Karim",
    rating: 4.0,
    reviewsCount: 8,
  },
  // 28
  {
    title: "Villa moderne à Bassam plage",
    description: "Villa neuve à 2 min de la plage.",
    price: 180000,
    location: "Grand-Bassam",
    latitude: 5.21,
    longitude: -3.74,
    images: [
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=600",
      "https://images.unsplash.com/photo-1522156373667-4c7234bbd804?w=600",
    ],
    amenities: ["Piscine", "Wi-Fi", "Climatisation"],
    available: true,
    ownerId: "owner28",
    ownerName: "Soro Abdoul",
    rating: 4.7,
    reviewsCount: 15,
  },
  // 29
  {
    title: "Appartement centre-ville à Bouaké",
    description: "Appartement pratique proche marché central.",
    price: 60000,
    location: "Bouaké",
    latitude: 7.69,
    longitude: -5.03,
    images: [
      "https://images.unsplash.com/photo-1600573472591-ee6f1ba5d8a5?w=600",
      "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=600",
    ],
    amenities: ["Wi-Fi", "Ventilateur"],
    available: true,
    ownerId: "owner29",
    ownerName: "Ouattara Mariam",
    rating: 4.2,
    reviewsCount: 9,
  },
  // 30
  {
    title: "Maison traditionnelle à Korhogo",
    description: "Maison spacieuse au style local.",
    price: 70000,
    location: "Korhogo",
    latitude: 9.45,
    longitude: -5.63,
    images: [
      "https://images.unsplash.com/photo-1586105251261-72a756497a12?w=600",
      "https://images.unsplash.com/photo-1605146769289-440113cc3d00?w=600",
    ],
    amenities: ["Jardin", "Cuisine équipée"],
    available: true,
    ownerId: "owner30",
    ownerName: "Fanta Diabaté",
    rating: 4.3,
    reviewsCount: 7,
  },

];

// Fonction pour peupler la base
const seedDatabase = async () => {
  try {
    console.log("Début du peuplement...");
    for (let i = 0; i < housesData.length; i++) {
      const house = housesData[i];
      const houseId = `house${i + 1}`;
      const houseWithDate = {
        ...house,
        id: houseId,
        createdAt: new Date().toISOString(),
      };
      const houseRef = ref(database, `houses/${houseId}`);
      await set(houseRef, houseWithDate);
      console.log(`Maison ${i + 1} ajoutée: ${house.title}`);
    }
    console.log("✅ Peuplement terminé !");
  } catch (error) {
    console.error("Erreur lors du peuplement:", error);
  }
};

// Lancer le script
seedDatabase();
