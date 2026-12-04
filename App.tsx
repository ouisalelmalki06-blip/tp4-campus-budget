
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';
type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};
type Filtre = 'Toutes' | 'En attente';

export default function App() {
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');

  const [depenses, setDepenses] = useState<Depense[]>([
    {
      id: 1,
      libelle: 'Cahier',
      montant: 35,
      categorie: 'Cours',
      validee: true,
    },
    {
      id: 2,
      libelle: 'Transport',
      montant: 20,
      categorie: 'Transport',
      validee: false,
    },
    {
      id: 3,
      libelle: 'Livre',
      montant: 120,
      categorie: 'Cours',
      validee: true,
    },
    {
      id: 4,
      libelle: 'Café',
      montant: 15,
      categorie: 'Vie',
      validee: false,
    },
  ]);

  const prochainId = useRef(5);
  const [idEnEdition, setIdEnEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('Toutes');
  const budget = 200;
  const nombreDepenses = depenses.length;

  const totalDepenses = depenses.reduce(
    (total, depense) => total + depense.montant,
    0
  );
  const montantValide = depenses
    .filter((depense) => depense.validee)
    .reduce((total, depense) => total + depense.montant, 0);
  const montantEnAttente = depenses
    .filter((depense) => !depense.validee)
    .reduce((total, depense) => total + depense.montant, 0);
  const budgetRestant = budget - totalDepenses;
  const ajouterDepense = () => {
    setErreur('');
    const libellePropre = libelle.trim();
    if (libellePropre === '') {
      setErreur('Veuillez saisir un libellé.');
      return;
    }
    const montantPropre = montant.trim().replace(',', '.');
    const formatValide = /^\d+(\.\d{1,2})?$/.test(montantPropre);
    const montantNombre = Number(montantPropre);
    if (
      montantPropre === '' ||
      !formatValide ||
      !Number.isFinite(montantNombre) ||
      montantNombre <= 0
    ) {
      setErreur(
        'Montant invalide : utilisez un nombre positif avec deux décimales maximum.'
      );
      return;
    }
    if (idEnEdition !== null) {
      setDepenses((ancienneListe) =>
        ancienneListe.map((depense) =>
          depense.id === idEnEdition
            ? {
                ...depense,
                libelle: libellePropre,
                montant: montantNombre,
                categorie: categorie,
              }
            : depense
        )
      );
    } else {
      const nouvelleDepense: Depense = {
        id: prochainId.current++,
        libelle: libellePropre,
        montant: montantNombre,
        categorie: categorie,
        validee: false,
      };

      setDepenses((ancienneListe) => [
        ...ancienneListe,
        nouvelleDepense,
      ]);
    }
    reinitialiserFormulaire();
  };

  const reinitialiserFormulaire = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
    setIdEnEdition(null);
  };
  const changerEtat = (id: number) => {
    setDepenses((ancienneListe) =>
      ancienneListe.map((depense) =>
        depense.id === id
          ? { ...depense, validee: !depense.validee }
          : depense
      )
    );
  };
  const supprimerDepense = (id: number) => {
    setDepenses((ancienneListe) =>
      ancienneListe.filter((depense) => depense.id !== id)
    );
    if (idEnEdition === id) {
      reinitialiserFormulaire();
    }
  };
  const modifierDepense = (depense: Depense) => {
    setIdEnEdition(depense.id);
    setLibelle(depense.libelle);
    setMontant(String(depense.montant));
    setCategorie(depense.categorie);
    setErreur('');
  };

  const depensesVisibles =
    filtre === 'Toutes'
      ? depenses
      : depenses.filter((depense) => !depense.validee);

  return (
    <View style={styles.container}>
      <FlatList
        data={depensesVisibles}
        keyExtractor={(item) => item.id.toString()}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>CampusBudget</Text>
            <View style={styles.statsContainer}>
              <Text style={styles.sectionTitle}>Statistiques</Text>
              <Text>Nombre de dépenses : {nombreDepenses}</Text>
              <Text>Total : {totalDepenses} MAD</Text>
              <Text>Montant validé : {montantValide} MAD</Text>
              <Text>Montant en attente : {montantEnAttente} MAD</Text>
              {budgetRestant >= 0 ? (
                <Text style={styles.budget}>
                  Budget restant : {budgetRestant} MAD
                </Text>
              ) : (
                <Text style={styles.overBudget}>
                  Budget dépassé de {Math.abs(budgetRestant)} MAD
                </Text>
              )}
            </View>
            <View style={styles.form}>
              <Text style={styles.sectionTitle}>
                {idEnEdition !== null
                  ? 'Modifier une dépense'
                  : 'Ajouter une dépense'}
              </Text>
              <Text>Libellé :</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex. : Cahier"
                value={libelle}
                onChangeText={setLibelle}
              />
              <Text>Montant (MAD) :</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex. : 35"
                value={montant}
                onChangeText={setMontant}
                keyboardType="decimal-pad"
              />
              <Text>Catégorie :</Text>
              <View style={styles.categories}>
                {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(
                  (item) => (
                    <Pressable
                      key={item}
                      style={[
                        styles.categoryButton,
                        categorie === item && styles.selectedCategory,
                      ]}
                      onPress={() => setCategorie(item)}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          categorie === item && styles.selectedCategoryText,
                        ]}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  )
                )}
              </View>
              {erreur !== '' && (
                <Text style={styles.error}>{erreur}</Text>
              )}
              <Pressable
                style={styles.addButton}
                onPress={ajouterDepense}
              >
                <Text style={styles.addButtonText}>
                  {idEnEdition !== null ? 'Enregistrer' : 'Ajouter'}
                </Text>
              </Pressable>
              {idEnEdition !== null && (
                <Pressable
                  style={styles.cancelButton}
                  onPress={reinitialiserFormulaire}
                >
                  <Text style={styles.cancelButtonText}>Annuler</Text>
                </Pressable>
              )}
            </View>
            <Text style={styles.sectionTitle}>Mes dépenses</Text>
            <View style={styles.filters}>
              <Pressable
                style={[
                  styles.filterButton,
                  filtre === 'Toutes' && styles.activeFilter,
                ]}
                onPress={() => setFiltre('Toutes')}
              >
                <Text
                  style={[
                    styles.filterText,
                    filtre === 'Toutes' && styles.activeFilterText,
                  ]}
                >
                  Toutes
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.filterButton,
                  filtre === 'En attente' && styles.activeFilter,
                ]}
                onPress={() => setFiltre('En attente')}
              >
                <Text
                  style={[
                    styles.filterText,
                    filtre === 'En attente' && styles.activeFilterText,
                  ]}
                >
                  En attente
                </Text>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.libelle}</Text>

            <Text>Montant : {item.montant} MAD</Text>
            <Text>Catégorie : {item.categorie}</Text>

            <Text
              style={item.validee ? styles.validated : styles.pending}
            >
              État : {item.validee ? 'Validée' : 'En attente'}
            </Text>

            <View style={styles.actions}>
              <Pressable
                style={styles.validateButton}
                onPress={() => changerEtat(item.id)}
              >
                <Text style={styles.buttonText}>
                  {item.validee ? 'Remettre en attente' : 'Valider'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.editButton}
                onPress={() => modifierDepense(item)}
              >
                <Text style={styles.buttonText}>Modifier</Text>
              </Pressable>

              <Pressable
                style={styles.deleteButton}
                onPress={() => supprimerDepense(item.id)}
              >
                <Text style={styles.buttonText}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {depenses.length === 0
              ? 'Aucune dépense enregistrée.'
              : 'Aucune dépense en attente.'}
          </Text>
        }
      />

      <StatusBar style="auto" />
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F7FD',
  },

  listContent: {
    padding: 16,
    paddingBottom: 30,
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#003796',
    textAlign: 'center',
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003796',
    marginBottom: 12,
    marginTop: 12,
  },

  statsContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 18,
    gap: 7,
  },

  budget: {
    color: 'green',
    fontWeight: 'bold',
    marginTop: 5,
  },

  overBudget: {
    color: 'red',
    fontWeight: 'bold',
    marginTop: 5,
  },

  form: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 18,
  },

  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },

  categories: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    marginBottom: 15,
  },

  categoryButton: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: '#003796',
    borderRadius: 8,
    alignItems: 'center',
  },

  selectedCategory: {
    backgroundColor: '#003796',
  },

  categoryText: {
    color: '#003796',
    fontWeight: 'bold',
  },

  selectedCategoryText: {
    color: '#FFFFFF',
  },

  addButton: {
    backgroundColor: '#003796',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
  },

  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  cancelButton: {
    backgroundColor: '#777777',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },

  cancelButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  error: {
    color: 'red',
    marginBottom: 10,
  },

  filters: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  filterButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#003796',
    borderRadius: 8,
    alignItems: 'center',
  },

  activeFilter: {
    backgroundColor: '#003796',
  },

  filterText: {
    color: '#003796',
    fontWeight: 'bold',
  },

  activeFilterText: {
    color: '#FFFFFF',
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DCE5F0',
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#003796',
    marginBottom: 8,
  },

  validated: {
    color: 'green',
    fontWeight: 'bold',
    marginTop: 5,
  },

  pending: {
    color: '#D97706',
    fontWeight: 'bold',
    marginTop: 5,
  },

  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 12,
  },

  validateButton: {
    backgroundColor: '#16834A',
    padding: 9,
    borderRadius: 7,
  },

  editButton: {
    backgroundColor: '#D97706',
    padding: 9,
    borderRadius: 7,
  },

  deleteButton: {
    backgroundColor: '#C62828',
    padding: 9,
    borderRadius: 7,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  emptyText: {
    textAlign: 'center',
    color: '#666666',
    marginTop: 20,
    fontSize: 16,
  },
});
