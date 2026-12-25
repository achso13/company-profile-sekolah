import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, UserRound, Users } from 'lucide-react';
import api from '../../services/api';
import { ErrorNotice } from '../../components/public/ErrorNotice';
import { PageHeader } from '../../components/public/PageHeader';
import type { OrgMember } from '../../types';

interface OrgTreeNode extends OrgMember {
  children: OrgTreeNode[];
}

function buildOrgTree(members: OrgMember[]): OrgTreeNode[] {
  const map = new Map<number, OrgTreeNode>();
  members.forEach((m) => map.set(m.id, { ...m, children: [] }));
  const roots: OrgTreeNode[] = [];
  members.forEach((m) => {
    const node = map.get(m.id)!;
    if (m.parent_id && map.has(m.parent_id)) {
      map.get(m.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

const OrgNodeCard: React.FC<{ node: OrgTreeNode; depth?: number }> = ({ node, depth = 0 }) => {
  const isRoot = depth === 0;
  return (
    <div className="flex flex-col items-center">
      <div
        className={`relative w-60 rounded-2xl border p-4 text-center shadow-card transition hover:-translate-y-0.5 hover:shadow-soft ${
          isRoot
            ? 'border-gold-400 bg-navy-900 text-white'
            : depth === 1
              ? 'border-navy-200 bg-white text-navy-900'
              : 'border-slate-200 bg-ivory text-navy-900'
        }`}
      >
        <div className="mx-auto h-16 w-16 overflow-hidden rounded-full border-2 border-gold-400 bg-navy-100">
          {node.photo_url ? (
            <img src={node.photo_url} alt={node.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-navy-500">
              <UserRound className="h-8 w-8" />
            </div>
          )}
        </div>
        <div
          className={`mt-3 text-[11px] font-bold uppercase tracking-wider ${
            isRoot ? 'text-gold-300' : 'text-gold-700'
          }`}
        >
          {node.position}
        </div>
        <div className={`mt-1 font-display text-sm font-bold ${isRoot ? 'text-white' : 'text-navy-900'}`}>
          {node.name}
        </div>
        {node.nip && (
          <div className={`mt-1 text-[11px] ${isRoot ? 'text-navy-200' : 'text-slate-500'}`}>
            NIP. {node.nip}
          </div>
        )}
      </div>

      {node.children.length > 0 && (
        <div className="flex flex-col items-center">
          {/* Vertical line down from parent */}
          <div className="h-7 w-0.5 bg-navy-200" />
          {/* Children row with horizontal connector */}
          <div className="relative flex flex-wrap justify-center gap-6 pt-5 lg:flex-nowrap">
            {node.children.length > 1 && (
              <div className="pointer-events-none absolute top-0 left-12 right-12 hidden h-0.5 bg-navy-200 lg:block" />
            )}
            {node.children.map((child) => (
              <div key={child.id} className="relative flex flex-col items-center">
                <div className="pointer-events-none absolute -top-5 hidden h-5 w-0.5 bg-navy-200 lg:block" />
                <OrgNodeCard node={child} depth={depth + 1} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const OrgChartPage: React.FC = () => {
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [division, setDivision] = useState('Semua');
  const [search, setSearch] = useState('');

  const loadMembers = useCallback(() => {
    setLoading(true);
    setError(false);
    api
      .get<OrgMember[]>('/public/org-members')
      .then((res) => setMembers(res.data || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const leadership = useMemo(() => members.filter((m) => m.is_leadership), [members]);
  const orgTree = useMemo(() => buildOrgTree(leadership), [leadership]);

  const divisions = useMemo(() => {
    const set = new Set<string>();
    members.forEach((m) => {
      if (m.division) set.add(m.division);
    });
    return ['Semua', ...Array.from(set)];
  }, [members]);

  const filteredDirectory = useMemo(() => {
    return members.filter((m) => {
      const matchDiv = division === 'Semua' || m.division === division;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.position.toLowerCase().includes(q) ||
        m.division.toLowerCase().includes(q);
      return matchDiv && matchSearch;
    });
  }, [members, division, search]);

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Tata Kelola & Pendidik"
        title="Struktur Organisasi & Direktori Guru"
        subtitle="Susunan pimpinan sekolah, koordinator bidang, serta jajaran pendidik dan tenaga kependidikan yang berdedikasi."
        breadcrumb="Struktur Organisasi"
      />

      {/* Section 1: Visual Leadership Hierarchy */}
      <section className="py-16 bg-ivory border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
              Bagan Hierarki Pimpinan
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
              Susunan Pimpinan & Koordinator
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Struktur koordinasi manajemen sekolah dari Kepala Sekolah hingga koordinator unit.
            </p>
          </div>

          <div className="mt-12 overflow-x-auto pb-6">
            {error ? (
              <ErrorNotice title="Data struktur organisasi gagal dimuat" onRetry={loadMembers} />
            ) : loading ? (
              <div className="py-16 text-center text-slate-600">Memuat bagan struktur organisasi...</div>
            ) : orgTree.length > 0 ? (
              <div className="inline-flex min-w-full justify-center gap-10 px-4">
                {orgTree.map((root) => (
                  <OrgNodeCard key={root.id} node={root} />
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500">
                Belum ada data bagan pimpinan yang diatur.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Filterable Teacher & Staff Directory */}
      <section className="py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                <Users className="h-4 w-4" aria-hidden="true" />
                Direktori Sivitas
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
                Daftar Lengkap Guru & Tenaga Kependidikan
              </h2>
            </div>

            <div className="relative w-full shrink-0 sm:max-w-sm lg:w-80">
              <label htmlFor="org-search" className="sr-only">
                Cari nama atau jabatan guru dan staf
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <input
                id="org-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau jabatan..."
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-navy-900 transition focus:border-navy-700"
              />
            </div>
          </div>

          {/* Division Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            {divisions.map((div) => (
              <button
                key={div}
                type="button"
                onClick={() => setDivision(div)}
                className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold transition ${
                  division === div
                    ? 'bg-navy-800 text-white shadow-sm'
                    : 'border border-slate-300 bg-white text-slate-700 hover:border-navy-400 hover:text-navy-900'
                }`}
              >
                {div}
              </button>
            ))}
          </div>

          {/* Cards Grid */}
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDirectory.map((member) => (
              <div
                key={member.id}
                className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-gold-300 hover:shadow-soft"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-navy-100">
                  {member.photo_url ? (
                    <img
                      src={member.photo_url}
                      alt={member.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-navy-400">
                      <UserRound className="h-9 w-9" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-md bg-navy-50 px-2 py-0.5 text-[11px] font-bold text-navy-700">
                    {member.division}
                  </span>
                  <h3 className="mt-1.5 font-display text-base font-bold text-navy-900">
                    {member.name}
                  </h3>
                  <div className="text-xs font-semibold text-gold-700">{member.position}</div>
                  {member.nip && (
                    <div className="mt-1 text-[11px] text-slate-600">NIP. {member.nip}</div>
                  )}
                  {member.bio && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {member.bio}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {!loading && filteredDirectory.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-500">
              Tidak ditemukan data guru atau staf sesuai filter.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
