import React, { useState } from 'react';
import { 
  Share2, 
  Copy, 
  Link, 
  Eye, 
  Edit, 
  Check, 
  Users
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { generateShareUrl } from '../services/firebaseService';

interface ShareTripProps {
  className?: string;
}

const ShareTrip: React.FC<ShareTripProps> = ({ className = '' }) => {
  const { state, shareTrip, cloneTrip } = useTrip();
  const [isSharing, setIsSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);

  const handleShare = async () => {
    try {
      setIsSharing(true);
      const url = await shareTrip();
      setShareUrl(url);
      setShowShareDialog(true);
    } catch (error) {
      console.error('Failed to share trip:', error);
    } finally {
      setIsSharing(false);
    }
  };

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const handleCloneTrip = async () => {
    try {
      await cloneTrip();
      setShowShareDialog(false);
    } catch (error) {
      console.error('Failed to clone trip:', error);
    }
  };

  const generateEditableUrl = () => {
    if (state.tripId) {
      return generateShareUrl(state.tripId, 'edit');
    }
    return null;
  };

  if (showShareDialog && shareUrl) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Share2 className="h-5 w-5 mr-2 text-thai-red" />
              Share Your Trip
            </h3>
            <button
              onClick={() => setShowShareDialog(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4">
            {/* View-only link */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Eye className="h-4 w-4 mr-2 text-blue-600" />
                <span className="font-medium text-gray-900">View-only link</span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Others can view your trip but cannot make changes
              </p>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50"
                />
                <button
                  onClick={() => copyToClipboard(shareUrl)}
                  className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center"
                >
                  {copySuccess ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Editable link */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Edit className="h-4 w-4 mr-2 text-green-600" />
                <span className="font-medium text-gray-900">Editable link</span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Others can view and edit your trip (collaborative planning)
              </p>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={generateEditableUrl() || ''}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50"
                />
                <button
                  onClick={() => copyToClipboard(generateEditableUrl() || '')}
                  className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center"
                >
                  {copySuccess ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Clone option */}
            {state.isReadOnly && (
              <div className="border rounded-lg p-4 bg-orange-50">
                <div className="flex items-center mb-2">
                  <Users className="h-4 w-4 mr-2 text-orange-600" />
                  <span className="font-medium text-gray-900">Make this trip yours</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  Create your own editable copy of this trip
                </p>
                <button
                  onClick={handleCloneTrip}
                  className="w-full px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 flex items-center justify-center"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Clone Trip
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-500">
              <Link className="h-4 w-4 mr-1" />
              {state.isOnline ? 'Live sync enabled' : 'Offline mode'}
            </div>
            <button
              onClick={() => setShowShareDialog(false)}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={handleShare}
      disabled={isSharing}
      className={`inline-flex items-center px-4 py-2 bg-thai-red text-white rounded-lg hover:bg-thai-sunset transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {isSharing ? (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          Sharing...
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4 mr-2" />
          Share Trip
        </>
      )}
    </button>
  );
};

export default ShareTrip;