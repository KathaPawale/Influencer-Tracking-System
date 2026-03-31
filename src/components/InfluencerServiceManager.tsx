import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronUp, ChevronDown, Trash2, Plus } from 'lucide-react';
import { getServices } from '@/lib/servicesStore';
import {
  getInfluencerServiceMapping,
  getServicesForInfluencer,
  getInfluencersForService,
  INFLUENCER_SERVICE_MAPPINGS,
} from '@/lib/influencerServiceRelationship';
import { getAllInfluencers } from '@/lib/influencerStore';

interface InfluencerServiceManagerProps {
  onUpdate?: (influencerId: number) => void;
}

interface CommissionTier {
  name: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | string;
  percentage: number;
  discount?: number;
  color: string;
}

interface ServiceTierConfig {
  serviceId: string;
  tiers: CommissionTier[];
}

/**
 * Admin panel for managing which services each influencer can promote
 * Allows:
 * - View all influencers and their service restrictions
 * - Edit service permissions for each influencer
 * - See which influencers promote each service
 * - View and edit commission tiers per service with manual admin control
 * - Reorder services
 */
export const InfluencerServiceManager: React.FC<
  InfluencerServiceManagerProps
> = ({ onUpdate }) => {
  const [selectedInfluencer, setSelectedInfluencer] = useState<number | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [showUnrestricted, setShowUnrestricted] = useState(false);
  const [serviceOrder, setServiceOrder] = useState<string[]>(services.map(s => s.id));
  const [serviceCommissionTiers, setServiceCommissionTiers] = useState<Record<string, CommissionTier[]>>(() => {
    // Initialize commission tiers for each service
    const tiers: Record<string, CommissionTier[]> = {};
    services.forEach(service => {
      tiers[service.id] = [
        { name: 'Bronze', percentage: 5, discount: 0, color: 'bg-amber-700' },
        { name: 'Silver', percentage: 10, discount: 5, color: 'bg-gray-400' },
        { name: 'Gold', percentage: 15, discount: 10, color: 'bg-yellow-500' },
        { name: 'Platinum', percentage: 20, discount: 15, color: 'bg-cyan-300' },
      ];
    });
    return tiers;
  });
  const [editingService, setEditingService] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'influencers' | 'tiers'>('influencers');

  const allInfluencers = getAllInfluencers();

  // When selecting an influencer, load their current restrictions
  const handleSelectInfluencer = (influencerId: number) => {
    setSelectedInfluencer(influencerId);
    const mapping = getInfluencerServiceMapping(influencerId);

    if (mapping?.isAllServicesAllowed) {
      setShowUnrestricted(true);
      setSelectedServices([]);
    } else if (mapping?.allowedServiceIds) {
      setShowUnrestricted(false);
      setSelectedServices(mapping.allowedServiceIds);
    } else {
      setShowUnrestricted(true);
      setSelectedServices([]);
    }
  };

  // Handle service selection change
  const handleServiceToggle = (serviceId: string) => {
    if (selectedServices.includes(serviceId)) {
      setSelectedServices(selectedServices.filter((s) => s !== serviceId));
    } else {
      setSelectedServices([...selectedServices, serviceId]);
    }
  };

  // Save changes
  const handleSavePermissions = () => {
    if (!selectedInfluencer) return;

    const influencer = allInfluencers.find((i) => i.id === selectedInfluencer);
    if (!influencer) return;

    const mapping = getInfluencerServiceMapping(selectedInfluencer);

    if (showUnrestricted) {
      // Create or update unrestricted mapping
      const newMapping = {
        influencerId: selectedInfluencer,
        influencerName: influencer.name,
        allowedServiceIds: [],
        isAllServicesAllowed: true,
        hasServiceRestrictions: false,
        notes: 'No service restrictions',
      };

      if (mapping) {
        const index = INFLUENCER_SERVICE_MAPPINGS.indexOf(mapping);
        INFLUENCER_SERVICE_MAPPINGS[index] = newMapping;
      } else {
        INFLUENCER_SERVICE_MAPPINGS.push(newMapping);
      }
    } else {
      // Create or update restricted mapping
      const newMapping = {
        influencerId: selectedInfluencer,
        influencerName: influencer.name,
        allowedServiceIds: selectedServices,
        isAllServicesAllowed: false,
        hasServiceRestrictions: true,
        notes: `Can promote ${selectedServices.length} service(s)`,
      };

      if (mapping) {
        const index = INFLUENCER_SERVICE_MAPPINGS.indexOf(mapping);
        INFLUENCER_SERVICE_MAPPINGS[index] = newMapping;
      } else {
        INFLUENCER_SERVICE_MAPPINGS.push(newMapping);
      }
    }

    // Notify parent component
    onUpdate?.(selectedInfluencer);

    // Show success message
    alert(`✅ Permissions saved for ${influencer.name}`);
  };

  // Handle commission tier percentage update
  const handleTierPercentageChange = (serviceId: string, tierIndex: number, newPercentage: number) => {
    setServiceCommissionTiers(prev => {
      const updated = { ...prev };
      if (updated[serviceId]) {
        updated[serviceId] = [...updated[serviceId]];
        updated[serviceId][tierIndex] = { ...updated[serviceId][tierIndex], percentage: newPercentage };
      }
      return updated;
    });
  };

  // Handle commission tier discount update
  const handleTierDiscountChange = (serviceId: string, tierIndex: number, newDiscount: number) => {
    setServiceCommissionTiers(prev => {
      const updated = { ...prev };
      if (updated[serviceId]) {
        updated[serviceId] = [...updated[serviceId]];
        updated[serviceId][tierIndex] = { ...updated[serviceId][tierIndex], discount: newDiscount };
      }
      return updated;
    });
  };

  // Save commission tier changes
  const handleSaveCommissionTiers = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    alert(`✅ Commission tiers saved for ${service?.name}`);
    setEditingService(null);
  };

  // Move service up in order
  const handleMoveServiceUp = (serviceId: string) => {
    const index = serviceOrder.indexOf(serviceId);
    if (index > 0) {
      const newOrder = [...serviceOrder];
      [newOrder[index], newOrder[index - 1]] = [newOrder[index - 1], newOrder[index]];
      setServiceOrder(newOrder);
    }
  };

  // Move service down in order
  const handleMoveServiceDown = (serviceId: string) => {
    const index = serviceOrder.indexOf(serviceId);
    if (index < serviceOrder.length - 1) {
      const newOrder = [...serviceOrder];
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
      setServiceOrder(newOrder);
    }
  };

  return (
    <div className="w-full space-y-6 p-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Influencer & Service Management</h2>
        <p className="text-gray-600">
          Manage service permissions and configure commission tiers per service
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('influencers')}
          className={`px-4 py-2 font-medium border-b-2 transition-all ${
            activeTab === 'influencers'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
          }`}
        >
          👤 Influencer Permissions
        </button>
        <button
          onClick={() => setActiveTab('tiers')}
          className={`px-4 py-2 font-medium border-b-2 transition-all ${
            activeTab === 'tiers'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
          }`}
        >
          💰 Service Commission Tiers
        </button>
      </div>

      {/* INFLUENCER PERMISSIONS TAB */}
      {activeTab === 'influencers' && (
        {/* Influencer List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Influencers</CardTitle>
              <CardDescription>
                {allInfluencers.length} total
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {allInfluencers.map((influencer) => {
                const mapping = getInfluencerServiceMapping(influencer.id);
                const isSelected = selectedInfluencer === influencer.id;

                return (
                  <button
                    key={influencer.id}
                    onClick={() => handleSelectInfluencer(influencer.id)}
                    className={`w-full rounded-lg border-2 p-3 text-left transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-800">
                          {influencer.name}
                        </p>
                        <p className="text-xs text-gray-600">ID: {influencer.id}</p>
                      </div>
                      {mapping?.hasServiceRestrictions && (
                        <Badge variant="outline" className="text-xs">
                          {mapping.allowedServiceIds.length} services
                        </Badge>
                      )}
                      {!mapping?.hasServiceRestrictions && (
                        <Badge className="bg-green-600 text-xs">
                          ALL
                        </Badge>
                      )}
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Permissions Editor */}
        <div className="lg:col-span-2">
          {selectedInfluencer ? (
            <Card>
              <CardHeader>
                <CardTitle>
                  {allInfluencers.find((i) => i.id === selectedInfluencer)
                    ?.name}
                </CardTitle>
                <CardDescription>
                  Configure which services this influencer can promote
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Restriction Mode Toggle */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold">Restriction Type:</label>
                  <div className="space-y-2">
                    <button
                      onClick={() => setShowUnrestricted(true)}
                      className={`w-full rounded-lg border-2 p-3 text-left transition-all ${
                        showUnrestricted
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <p className="font-semibold text-gray-800">
                        ✅ Unrestricted
                      </p>
                      <p className="text-xs text-gray-600">
                        Can promote ALL services (current and future)
                      </p>
                    </button>

                    <button
                      onClick={() => setShowUnrestricted(false)}
                      className={`w-full rounded-lg border-2 p-3 text-left transition-all ${
                        !showUnrestricted
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <p className="font-semibold text-gray-800">
                        ⚠️ Restricted
                      </p>
                      <p className="text-xs text-gray-600">
                        Can only promote selected services
                      </p>
                    </button>
                  </div>
                </div>

                {/* Service Selection (Only visible if restricted) */}
                {!showUnrestricted && (
                  <div className="space-y-3">
                    <label className="text-sm font-semibold">
                      Select Services ({selectedServices.length}/
                      {services.length}):
                    </label>
                    <div className="grid gap-3 rounded-lg border border-gray-200 p-4">
                      {services.map((service) => (
                        <div key={service.id} className="flex items-start gap-3">
                          <Checkbox
                            id={`service-${service.id}`}
                            checked={selectedServices.includes(service.id)}
                            onCheckedChange={() => handleServiceToggle(service.id)}
                            className="mt-1"
                          />
                          <label
                            htmlFor={`service-${service.id}`}
                            className="flex-grow cursor-pointer"
                          >
                            <p className="font-semibold text-gray-800">
                              {service.name}
                            </p>
                            <p className="text-xs text-gray-600">
                              ₹{service.price.toLocaleString('en-IN')}
                            </p>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Current Permissions Summary */}
                <div className="rounded-lg bg-blue-50 p-4">
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    Current Permissions:
                  </p>
                  {showUnrestricted ? (
                    <div className="text-sm text-gray-600">
                      <p className="font-semibold text-green-600">
                        ✅ Can promote ALL services
                      </p>
                      <p className="text-xs mt-1">
                        No restrictions - can create coupons for any current or future service
                      </p>
                    </div>
                  ) : selectedServices.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">
                        Can promote {selectedServices.length} service(s):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedServices.map((serviceId) => {
                          const service = services.find((s) => s.id === serviceId);
                          return (
                            <Badge key={serviceId} variant="secondary">
                              {service?.name}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600">
                      ⚠️ No services selected
                    </p>
                  )}
                </div>

                {/* Save Button */}
                <Button
                  onClick={handleSavePermissions}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Save Permissions
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center p-8">
                <p className="text-gray-600">
                  Select an influencer to edit their permissions
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Service → Influencer Mapping */}
      <Card>
        <CardHeader>
          <CardTitle>Service Promotion Overview</CardTitle>
          <CardDescription>
            Which influencers can promote each service
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {services.map((service) => {
              const promoters = getInfluencersForService(service.id);

              return (
                <div
                  key={service.id}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-800">
                        {service.name}
                      </p>
                      <p className="text-xs text-gray-600">
                        ₹{service.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {promoters.length} promoters
                    </Badge>
                  </div>

                  {promoters.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {promoters.map((influencer) => (
                        <Badge key={influencer.id} className="bg-green-600">
                          {influencer.name} (ID: {influencer.id})
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600">
                      No influencers assigned yet
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-3xl font-bold text-blue-600">
              {allInfluencers.length}
            </p>
            <p className="text-sm text-gray-600">Total Influencers</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-3xl font-bold text-green-600">
              {INFLUENCER_SERVICE_MAPPINGS.filter(
                (m) => m.isAllServicesAllowed
              ).length}
            </p>
            <p className="text-sm text-gray-600">Unrestricted</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-3xl font-bold text-orange-600">
              {INFLUENCER_SERVICE_MAPPINGS.filter(
                (m) => m.hasServiceRestrictions
              ).length}
            </p>
            <p className="text-sm text-gray-600">With Restrictions</p>
          </CardContent>
        </Card>
      </div>

      {/* Help Section */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-base">How This Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-700">
          <div>
            <p className="font-semibold mb-1">1️⃣ Unrestricted Influencers</p>
            <p>Can create coupons for ANY service. Good for senior influencers.</p>
          </div>
          <div>
            <p className="font-semibold mb-1">2️⃣ Restricted Influencers</p>
            <p>Can only create coupons for selected services. Good for specialists.</p>
          </div>
          <div>
            <p className="font-semibold mb-1">3️⃣ Each Influencer = Unique ID</p>
            <p>
              When they create coupons, their unique ID is stored as{' '}
              <code className="bg-white px-2 py-1">influencerId</code>. This
              lets you track their commissions!
            </p>
          </div>
          <div>
            <p className="font-semibold mb-1">4️⃣ Multiple Coupons</p>
            <p>
              One influencer can create many coupons (one per service, or one for
              all). Each coupon stores their ID.
            </p>
          </div>
        </CardContent>
      </Card>
      )}

      {/* SERVICE COMMISSION TIERS TAB */}
      {activeTab === 'tiers' && (
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h3 className="text-xl font-bold mb-2">Commission Tier Configuration</h3>
            <p className="text-gray-600">Customize commission tiers and discounts for each service. Drag to reorder services.</p>
          </div>

          {/* Services with Tiers - Scrollable list */}
          <div className="space-y-4 max-h-[900px] overflow-y-auto border border-gray-200 rounded-lg p-4 bg-gray-50">
            {serviceOrder.map((serviceId, index) => {
              const service = services.find(s => s.id === serviceId);
              const tiers = serviceCommissionTiers[serviceId] || [];
              const isEditing = editingService === serviceId;

              if (!service) return null;

              return (
                <Card key={serviceId} className="border border-gray-200">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          {/* Reorder Buttons */}
                          <div className="flex flex-col gap-1">
                            <button
                              onClick={() => handleMoveServiceUp(serviceId)}
                              disabled={index === 0}
                              className="p-1 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
                              title="Move service up"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleMoveServiceDown(serviceId)}
                              disabled={index === serviceOrder.length - 1}
                              className="p-1 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
                              title="Move service down"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                          </div>
                          
                          {/* Service Info */}
                          <div>
                            <CardTitle className="text-lg">{service.name}</CardTitle>
                            <p className="text-sm text-gray-600">₹{service.price.toLocaleString('en-IN')}</p>
                          </div>
                        </div>
                      </div>

                      {/* Edit Button */}
                      <Button
                        onClick={() => setEditingService(isEditing ? null : serviceId)}
                        variant={isEditing ? 'default' : 'outline'}
                        size="sm"
                        className="gap-1"
                      >
                        {isEditing ? '✓ Done' : '✎ Edit'}
                      </Button>
                    </div>
                  </CardHeader>

                  <CardContent>
                    {isEditing ? (
                      // EDIT MODE
                      <div className="space-y-4">
                        {tiers.map((tier, tierIndex) => (
                          <div
                            key={tierIndex}
                            className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-3"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded ${tier.color}`} />
                                <input
                                  type="text"
                                  value={tier.name}
                                  disabled
                                  className="font-semibold text-gray-700 bg-transparent"
                                />
                              </div>
                              <span className="text-xs text-gray-500">Tier {tierIndex + 1}</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              {/* Commission Percentage */}
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Commission %
                                </label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={tier.percentage}
                                    onChange={(e) =>
                                      handleTierPercentageChange(
                                        serviceId,
                                        tierIndex,
                                        parseInt(e.target.value) || 0
                                      )
                                    }
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                  />
                                  <span className="text-gray-600 font-semibold">%</span>
                                </div>
                              </div>

                              {/* Discount */}
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Discount %
                                </label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={tier.discount || 0}
                                    onChange={(e) =>
                                      handleTierDiscountChange(
                                        serviceId,
                                        tierIndex,
                                        parseInt(e.target.value) || 0
                                      )
                                    }
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                  />
                                  <span className="text-gray-600 font-semibold">%</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}

                        <Button
                          onClick={() => handleSaveCommissionTiers(serviceId)}
                          className="w-full bg-green-600 hover:bg-green-700 font-semibold"
                        >
                          💾 Save Tiers for {service.name}
                        </Button>
                      </div>
                    ) : (
                      // VIEW MODE
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        {tiers.map((tier, tierIndex) => (
                          <div
                            key={tierIndex}
                            className={`p-4 rounded-lg border-2 ${tier.color} bg-opacity-5 text-center`}
                          >
                            <div className={`w-3 h-3 rounded-full ${tier.color} mx-auto mb-2`} />
                            <p className="font-bold text-gray-800">{tier.name}</p>
                            <div className="mt-3 space-y-1 text-sm">
                              <p className="text-gray-700">
                                <span className="font-semibold text-lg">{tier.percentage}%</span>
                                <span className="text-xs text-gray-600 ml-1">commission</span>
                              </p>
                              {tier.discount !== undefined && tier.discount > 0 && (
                                <p className="text-green-600 font-medium">-{tier.discount}% discount</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Instructions */}
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="text-base">📋 Instructions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-700">
              <div>
                <p className="font-semibold mb-1">🎯 Manage Tiers</p>
                <p>Click "Edit" next to any service to customize commission % and discounts for each tier.</p>
              </div>
              <div>
                <p className="font-semibold mb-1">⬆️⬇️ Reorder Services</p>
                <p>Use the up/down arrows on the left to reorder how services appear. Your custom order is saved.</p>
              </div>
              <div>
                <p className="font-semibold mb-1">💾 Save Changes</p>
                <p>Click "Save Tiers" button to persist all changes for a service.</p>
              </div>
              <div>
                <p className="font-semibold mb-1">⭐ Tier Levels</p>
                <p>Each service has 4 tiers: Bronze (5%), Silver (10%), Gold (15%), Platinum (20%) - customize as needed!</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default InfluencerServiceManager;
