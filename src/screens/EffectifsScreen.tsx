import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { mockClasses, mockEleves } from '../data/mock';
import { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { Eleve } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Effectifs'>;

const EffectifsScreen = ({ route, navigation }: Props) => {
  const { classeId } = route.params;
  const classe = mockClasses.find((c) => c.id === classeId);

  // TODO API : remplacer par api.effectifs(classeId).
  const eleves: Eleve[] = mockEleves.filter((e) => e.classeId === classeId);

  const renderEleve = ({ item, index }: { item: Eleve; index: number }) => (
    <View style={[styles.ligne, index % 2 === 1 && styles.ligneAlt]}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {item.prenom.charAt(0)}
          {item.nom.charAt(0)}
        </Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.nom}>
          {item.prenom} {item.nom}
        </Text>
        <Text style={styles.matricule}>Matricule : {item.matricule}</Text>
      </View>
      <View style={[styles.badge, item.sexe === 'F' ? styles.badgeF : styles.badgeM]}>
        <Text style={styles.badgeText}>{item.sexe}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.flex}>
      <View style={styles.entete}>
        <Text style={styles.titre}>Classe : {classe?.libelle ?? '—'}</Text>
        <Text style={styles.sousTitre}>
          {classe?.anneeScolaire} · {classe?.salle} · Effectif : {eleves.length}
        </Text>
      </View>

      <FlatList
        data={eleves}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.liste}
        renderItem={renderEleve}
      />

      <View style={styles.pied}>
        <TouchableOpacity
          style={styles.bouton}
          onPress={() => navigation.navigate('Absences', { classeId })}
        >
          <Text style={styles.boutonText}>Signaler les absences</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  entete: {
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  titre: { fontSize: 17, fontWeight: '700', color: colors.text },
  sousTitre: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  liste: { padding: 16 },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 8,
  },
  ligneAlt: { backgroundColor: colors.noteRowAlt },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { color: colors.primaryDark, fontWeight: '700', fontSize: 14 },
  info: { flex: 1 },
  nom: { fontSize: 14, fontWeight: '600', color: colors.text },
  matricule: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  badge: {
    borderRadius: 10,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  badgeF: { backgroundColor: '#FDE7EC' },
  badgeM: { backgroundColor: colors.primaryLight },
  badgeText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  pied: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  bouton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  boutonText: { color: colors.white, fontSize: 15, fontWeight: '700' },
});

export { EffectifsScreen };