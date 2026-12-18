import React, { useState } from 'react';
import { Button, Header, Muted, Screen, ToggleRow } from '@/components/ui';
import { useStore } from '@/store';
import { ALLOWED_APP_CATALOG } from '@/types';
import { useRouter } from 'expo-router';

export default function AppsPermitidos() {
  const router = useRouter();
  const { data, setAllowedApps } = useStore();
  const [selected, setSelected] = useState<string[]>(data.allowedApps);

  const toggle = (name: string, on: boolean) =>
    setSelected((cur) => (on ? [...cur, name] : cur.filter((x) => x !== name)));

  return (
    <Screen
      footer={
        <Button
          label="Salvar lista"
          onPress={() => {
            setAllowedApps(selected);
            router.back();
          }}
        />
      }
    >
      <Header title="Apps permitidos" />
      <Muted>Durante o foco, só estes apps ficam disponíveis. O InFlow sempre fica liberado.</Muted>
      {ALLOWED_APP_CATALOG.map((name) => (
        <ToggleRow key={name} label={name} value={selected.includes(name)} onChange={(v) => toggle(name, v)} />
      ))}
    </Screen>
  );
}
