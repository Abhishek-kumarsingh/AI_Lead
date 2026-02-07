import { LeadWithPrediction } from '../../services/api';
import { Mail, Building2, User, Phone, TrendingUp, Activity } from 'lucide-react';

interface LeadCardProps {
  lead: LeadWithPrediction;
  onScore: (leadId: string) => void;
  onUpdateStatus: (leadId: string, status: string) => void;
}

export function LeadCard({ lead, onScore, onUpdateStatus }: LeadCardProps) {
  const getCategoryColor = (category?: string) => {
    switch (category) {
      case 'hot':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'warm':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'cold':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-green-100 text-green-800';
      case 'contacted':
        return 'bg-blue-100 text-blue-800';
      case 'qualified':
        return 'bg-purple-100 text-purple-800';
      case 'converted':
        return 'bg-emerald-100 text-emerald-800';
      case 'lost':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {lead.full_name || 'Unknown Lead'}
          </h3>
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <Mail className="w-4 h-4 mr-1" />
            {lead.email}
          </div>
        </div>

        {lead.prediction && (
          <div className="flex flex-col items-end gap-2">
            <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(lead.prediction.category)}`}>
              {lead.prediction.category?.toUpperCase()}
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-gray-500" />
              <span className="text-2xl font-bold text-gray-900">
                {lead.prediction.lead_score}
              </span>
              <span className="text-sm text-gray-500">/100</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
        {lead.company && (
          <div className="flex items-center text-gray-700">
            <Building2 className="w-4 h-4 mr-2 text-gray-400" />
            {lead.company}
          </div>
        )}
        {lead.job_title && (
          <div className="flex items-center text-gray-700">
            <User className="w-4 h-4 mr-2 text-gray-400" />
            {lead.job_title}
          </div>
        )}
        {lead.phone && (
          <div className="flex items-center text-gray-700">
            <Phone className="w-4 h-4 mr-2 text-gray-400" />
            {lead.phone}
          </div>
        )}
        {lead.lead_source && (
          <div className="flex items-center text-gray-700">
            <Activity className="w-4 h-4 mr-2 text-gray-400" />
            {lead.lead_source}
          </div>
        )}
      </div>

      {lead.prediction && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="text-xs font-medium text-gray-600 mb-2">
            Conversion Probability
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{
                  width: `${lead.prediction.conversion_probability * 100}%`,
                }}
              />
            </div>
            <span className="text-sm font-semibold text-gray-700">
              {(lead.prediction.conversion_probability * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Status:</span>
          <select
            value={lead.status}
            onChange={(e) => onUpdateStatus(lead.id, e.target.value)}
            className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(lead.status)}`}
          >
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="converted">Converted</option>
            <option value="lost">Lost</option>
          </select>
        </div>

        {!lead.prediction && (
          <button
            onClick={() => onScore(lead.id)}
            className="text-sm px-4 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Score Lead
          </button>
        )}
      </div>
    </div>
  );
}
