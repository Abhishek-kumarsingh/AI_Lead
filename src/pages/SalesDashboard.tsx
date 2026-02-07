import { useState, useEffect } from 'react';
import { LeadCard } from '../components/Dashboard/LeadCard';
import {
  fetchLeads,
  scoreLead,
  updateLeadStatus,
  LeadWithPrediction,
} from '../services/api';
import { Filter, RefreshCw, Search } from 'lucide-react';

export function SalesDashboard() {
  const [leads, setLeads] = useState<LeadWithPrediction[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<LeadWithPrediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'score' | 'date'>('score');

  useEffect(() => {
    loadLeads();
  }, []);

  useEffect(() => {
    filterAndSortLeads();
  }, [leads, searchTerm, categoryFilter, statusFilter, sortBy]);

  const loadLeads = async () => {
    try {
      setLoading(true);
      const data = await fetchLeads();
      setLeads(data);
    } catch (error) {
      console.error('Error loading leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortLeads = () => {
    let filtered = [...leads];

    if (searchTerm) {
      filtered = filtered.filter(
        (lead) =>
          lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lead.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lead.company?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(
        (lead) => lead.prediction?.category === categoryFilter
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((lead) => lead.status === statusFilter);
    }

    filtered.sort((a, b) => {
      if (sortBy === 'score') {
        const scoreA = a.prediction?.lead_score || 0;
        const scoreB = b.prediction?.lead_score || 0;
        return scoreB - scoreA;
      } else {
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
    });

    setFilteredLeads(filtered);
  };

  const handleScoreLead = async (leadId: string) => {
    try {
      await scoreLead(leadId);
      await loadLeads();
    } catch (error) {
      console.error('Error scoring lead:', error);
    }
  };

  const handleUpdateStatus = async (leadId: string, status: string) => {
    try {
      await updateLeadStatus(
        leadId,
        status as 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
      );
      await loadLeads();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const stats = {
    total: leads.length,
    hot: leads.filter((l) => l.prediction?.category === 'hot').length,
    warm: leads.filter((l) => l.prediction?.category === 'warm').length,
    cold: leads.filter((l) => l.prediction?.category === 'cold').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
          <p className="text-gray-600">Loading leads...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Sales Dashboard
          </h1>
          <p className="text-gray-600">
            Manage and prioritize your leads with AI-powered scoring
          </p>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">Total Leads</div>
            <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">Hot Leads</div>
            <div className="text-3xl font-bold text-red-600">{stats.hot}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">Warm Leads</div>
            <div className="text-3xl font-bold text-orange-600">{stats.warm}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">Cold Leads</div>
            <div className="text-3xl font-bold text-blue-600">{stats.cold}</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search leads..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                <option value="hot">Hot</option>
                <option value="warm">Warm</option>
                <option value="cold">Cold</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="converted">Converted</option>
                <option value="lost">Lost</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'score' | 'date')}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="score">Sort by Score</option>
                <option value="date">Sort by Date</option>
              </select>

              <button
                onClick={loadLeads}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredLeads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              onScore={handleScoreLead}
              onUpdateStatus={handleUpdateStatus}
            />
          ))}
        </div>

        {filteredLeads.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No leads found matching your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
