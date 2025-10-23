import React, { useState, useRef, useEffect } from 'react';
import type { Participant, Squad, AssignmentPayload, DeviceType } from './types';

export interface MobileSquadAssignmentProps {
  participants: Participant[];
  squads: Squad[];
  onAssign: (payload: AssignmentPayload) => void;
  onUnassign: (payload: AssignmentPayload) => void;
  deviceType?: DeviceType;
}

export const MobileSquadAssignment: React.FC<MobileSquadAssignmentProps> = ({
  participants,
  squads,
  onAssign,
  onUnassign,
  deviceType = 'mobile',
}) => {
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [bottomSheetOpen, setBottomSheetOpen] = useState(false);
  const [activeCard, setActiveCard] = useState<number | null>(null);
  const [visibleStart, setVisibleStart] = useState(0);
  const [visibleCount] = useState(20);
  const listRef = useRef<HTMLDivElement>(null);
  const [swipedCard, setSwipedCard] = useState<number | null>(null);
  const [swipeStart, setSwipeStart] = useState<{ x: number; y: number } | null>(null);
  const [draggedParticipant, setDraggedParticipant] = useState<number | null>(null);
  const [dragOverSquad, setDragOverSquad] = useState<number | null>(null);

  const unassignedParticipants = participants.filter(p => !p.squadId);

  const shouldVirtualize = unassignedParticipants.length > 20;
  const visibleParticipants = shouldVirtualize
    ? unassignedParticipants.slice(visibleStart, visibleStart + visibleCount)
    : unassignedParticipants;

  useEffect(() => {
    if (!shouldVirtualize || !listRef.current) return;

    const handleScroll = () => {
      if (!listRef.current) return;
      const scrollTop = listRef.current.scrollTop;
      const itemHeight = 64;
      const newStart = Math.floor(scrollTop / itemHeight);
      setVisibleStart(newStart);
    };

    const list = listRef.current;
    list.addEventListener('scroll', handleScroll);
    return () => list.removeEventListener('scroll', handleScroll);
  }, [shouldVirtualize]);

  const handleParticipantClick = (participant: Participant) => {
    setSelectedParticipant(participant);
    setBottomSheetOpen(true);
  };

  const handleCloseBottomSheet = () => {
    setBottomSheetOpen(false);
    setSelectedParticipant(null);
  };

  const handleSwipeStart = (e: React.TouchEvent, participantId: number) => {
    if (deviceType !== 'mobile') return;
    const touch = e.touches[0];
    setSwipeStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleSwipeMove = (e: React.TouchEvent) => {
    if (deviceType !== 'mobile' || !swipeStart) return;
  };

  const handleSwipeEnd = (e: React.TouchEvent, participantId: number) => {
    if (deviceType !== 'mobile' || !swipeStart) return;

    const touch = e.changedTouches?.[0] || (e as any).touches?.[0];
    if (!touch) {
      setSwipeStart(null);
      return;
    }

    const deltaX = touch.clientX - swipeStart.x;
    const SWIPE_THRESHOLD = 50;

    if (Math.abs(deltaX) >= SWIPE_THRESHOLD) {
      setSwipedCard(participantId);
    }

    setSwipeStart(null);
  };

  const handleDragStart = (e: React.DragEvent, participantId: number) => {
    if (deviceType !== 'desktop') return;
    e.dataTransfer?.setData('participantId', participantId.toString());
    setDraggedParticipant(participantId);
  };

  const handleDragOver = (e: React.DragEvent, squadId: number) => {
    if (deviceType !== 'desktop') return;
    e.preventDefault();
    setDragOverSquad(squadId);
  };

  const handleDragLeave = () => {
    setDragOverSquad(null);
  };

  const handleDrop = (e: React.DragEvent, squadId: number) => {
    if (deviceType !== 'desktop') return;
    e.preventDefault();

    const participantId = parseInt(e.dataTransfer.getData('participantId'));
    const squad = squads.find(s => s.id === squadId);
    if (!squad) return;

    const firstEmptyRole = [...squad.criticalRoles, ...squad.recommendedRoles].find(r => !r.participantId);
    if (firstEmptyRole) {
      onAssign({
        participantId,
        squadId,
        roleId: firstEmptyRole.id,
      });
    }

    setDraggedParticipant(null);
    setDragOverSquad(null);
  };

  const handleAssign = (squadId: number, roleId: string) => {
    if (!selectedParticipant) return;

    onAssign({
      participantId: selectedParticipant.id,
      squadId,
      roleId,
    });

    handleCloseBottomSheet();
  };

  const handleUnassign = () => {
    if (!selectedParticipant || !selectedParticipant.squadId) return;

    const squad = squads.find(s => s.id === selectedParticipant.squadId);
    if (!squad) return;

    const roleSlot = [...squad.criticalRoles, ...squad.recommendedRoles].find(
      r => r.participantId === selectedParticipant.id
    );

    onUnassign({
      participantId: selectedParticipant.id,
      squadId: selectedParticipant.squadId,
      roleId: roleSlot?.id || null,
    });

    handleCloseBottomSheet();
  };

  const getSquadReadinessStatus = (squad: Squad): 'red' | 'yellow' | 'green' => {
    const totalAssigned =
      squad.criticalRoles.filter(r => r.participantId).length +
      squad.recommendedRoles.filter(r => r.participantId).length +
      squad.fillerParticipants.length;

    if (totalAssigned <= 4) return 'red';
    if (totalAssigned <= 7) return 'yellow';
    return 'green';
  };

  const getSquadStatusClass = (status: 'red' | 'yellow' | 'green'): string => {
    const statusMap = {
      red: 'bg-red-600',
      yellow: 'bg-yellow-500',
      green: 'bg-green-600',
    };
    return statusMap[status];
  };

  return (
    <div className="mobile-squad-assignment">
      <div className="unassigned-section">
        <h2>Unassigned ({unassignedParticipants.length})</h2>
        <div
          ref={listRef}
          className="participant-list"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            ...(shouldVirtualize && {
              height: '600px',
              overflow: 'auto',
              position: 'relative',
            })
          }}
        >
          {shouldVirtualize && (
            <div style={{ height: `${unassignedParticipants.length * 64}px`, position: 'relative' }}>
              <div style={{ position: 'absolute', top: `${visibleStart * 64}px`, width: '100%' }}>
                {visibleParticipants.map(participant => (
                  <button
                    key={participant.id}
                    data-testid="participant-card"
                    aria-label={`Assign ${participant.discordName}`}
                    onClick={() => handleParticipantClick(participant)}
                    onMouseDown={() => setActiveCard(participant.id)}
                    onMouseUp={() => setActiveCard(null)}
                    onTouchStart={(e) => {
                      setActiveCard(participant.id);
                      handleSwipeStart(e, participant.id);
                    }}
                    onTouchMove={handleSwipeMove}
                    onTouchEnd={(e) => {
                      setActiveCard(null);
                      handleSwipeEnd(e, participant.id);
                    }}
                    draggable={deviceType === 'desktop'}
                    onDragStart={(e) => handleDragStart(e, participant.id)}
                    className={`participant-card ${activeCard === participant.id ? 'active' : ''}`}
                    style={{ minHeight: '56px', padding: '12px 16px', marginBottom: '8px' }}
                  >
                    <span>{participant.discordName}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {!shouldVirtualize && visibleParticipants.map(participant => (
            <button
              key={participant.id}
              data-testid="participant-card"
              aria-label={`Assign ${participant.discordName}`}
              onClick={() => handleParticipantClick(participant)}
              onMouseDown={() => setActiveCard(participant.id)}
              onMouseUp={() => setActiveCard(null)}
              onTouchStart={(e) => {
                setActiveCard(participant.id);
                handleSwipeStart(e, participant.id);
              }}
              onTouchMove={handleSwipeMove}
              onTouchEnd={(e) => {
                setActiveCard(null);
                handleSwipeEnd(e, participant.id);
              }}
              draggable={deviceType === 'desktop'}
              onDragStart={(e) => handleDragStart(e, participant.id)}
              className={`participant-card ${activeCard === participant.id ? 'active' : ''}`}
              style={{ minHeight: '56px', padding: '12px 16px' }}
            >
              <span>{participant.discordName}</span>
            </button>
          ))}

          {swipedCard && deviceType === 'mobile' && (
            <div
              data-testid="swipe-actions"
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: 'white',
                padding: '12px',
                boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
                zIndex: 10,
              }}
            >
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {squads.map(squad => {
                  const firstEmptyRole = [...squad.criticalRoles, ...squad.recommendedRoles].find(r => !r.participantId);
                  return (
                    <button
                      key={squad.id}
                      onClick={() => {
                        if (firstEmptyRole) {
                          onAssign({
                            participantId: swipedCard,
                            squadId: squad.id,
                            roleId: firstEmptyRole.id,
                          });
                        }
                        setSwipedCard(null);
                      }}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        borderRadius: '4px',
                        border: 'none',
                      }}
                    >
                      {squad.name}
                    </button>
                  );
                })}
                <button
                  onClick={() => setSwipedCard(null)}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#6b7280',
                    color: 'white',
                    borderRadius: '4px',
                    border: 'none',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="squads-section">
        {deviceType === 'desktop' && (
          <div style={{ padding: '12px', fontSize: '14px', color: '#6b7280' }}>
            Use tap or keyboard navigation for accessible assignment
          </div>
        )}
        {squads.map(squad => {
          const status = getSquadReadinessStatus(squad);
          return (
            <div
              key={squad.id}
              data-testid="squad-card"
              className={`squad-card ${dragOverSquad === squad.id ? 'drag-over' : ''}`}
              onDragOver={(e) => handleDragOver(e, squad.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, squad.id)}
            >
              <div className="squad-header">
                <h3>{squad.name}</h3>
                <div data-testid="squad-status" className={getSquadStatusClass(status)}>
                  {status.toUpperCase()}
                </div>
              </div>

              <div className="critical-roles">
                <h4>Critical Roles</h4>
                {squad.criticalRoles.map(role => (
                  <div key={role.id} data-testid="role-item" className="role-item">
                    <span>{role.roleType}</span>
                    <span data-testid="status-icon">{role.participantId ? '✓' : '⚠️'}</span>
                    {role.participantId && (
                      <button
                        onClick={() => {
                          const p = participants.find(p => p.id === role.participantId);
                          if (p) handleParticipantClick(p);
                        }}
                      >
                        {participants.find(p => p.id === role.participantId)?.discordName}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="recommended-roles">
                <h4>Recommended Roles</h4>
                {squad.recommendedRoles.map(role => (
                  <div key={role.id} data-testid="role-item" className="role-item">
                    <span>{role.roleType}</span>
                    <span data-testid="status-icon">{role.participantId ? '✓' : '○'}</span>
                    {role.participantId && (
                      <button
                        onClick={() => {
                          const p = participants.find(p => p.id === role.participantId);
                          if (p) handleParticipantClick(p);
                        }}
                      >
                        {participants.find(p => p.id === role.participantId)?.discordName}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {deviceType === 'desktop' && (
                <div className="drag-handles">
                  <button aria-label="Drag handle">⋮⋮</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {bottomSheetOpen && selectedParticipant && (
        <>
          <div
            data-testid="backdrop"
            className="backdrop"
            onClick={handleCloseBottomSheet}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              zIndex: 40,
            }}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bottom-sheet-title"
            className="bottom-sheet"
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: 'white',
              borderTopLeftRadius: '16px',
              borderTopRightRadius: '16px',
              padding: '24px',
              zIndex: 50,
            }}
          >
            <h3 id="bottom-sheet-title">
              Assign "{selectedParticipant.discordName}"
            </h3>

            {selectedParticipant.squadId ? (
              <div>
                <p>Currently assigned to squad {selectedParticipant.squadId}</p>
                <button
                  onClick={handleUnassign}
                  style={{ minHeight: '48px', width: '100%', marginTop: '16px' }}
                >
                  Unassign
                </button>
              </div>
            ) : (
              <div className="squad-options">
                {squads.map(squad => (
                  <div key={squad.id} className="squad-option">
                    <h4>{squad.name}</h4>

                    {squad.criticalRoles
                      .filter(r => !r.participantId)
                      .map(role => (
                        <button
                          key={role.id}
                          onClick={() => handleAssign(squad.id, role.id)}
                          style={{ minHeight: '48px', width: '100%', marginBottom: '8px' }}
                          aria-label={`Assign to ${role.roleType} in ${squad.name}`}
                        >
                          Assign to {role.roleType} (Critical - Empty)
                        </button>
                      ))}

                    {squad.criticalRoles.filter(r => r.participantId).length > 0 && (
                      <div className="filled-roles">
                        {squad.criticalRoles
                          .filter(r => r.participantId)
                          .map(role => (
                            <p key={role.id}>
                              {role.roleType} - Filled
                            </p>
                          ))}
                      </div>
                    )}

                    {squad.recommendedRoles
                      .filter(r => !r.participantId)
                      .map(role => (
                        <button
                          key={role.id}
                          onClick={() => handleAssign(squad.id, role.id)}
                          style={{ minHeight: '48px', width: '100%', marginBottom: '8px' }}
                          aria-label={`Assign to ${role.roleType} in ${squad.name}`}
                        >
                          Assign to {role.roleType}
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleCloseBottomSheet}
              style={{ minHeight: '48px', width: '100%', marginTop: '16px' }}
            >
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
};
