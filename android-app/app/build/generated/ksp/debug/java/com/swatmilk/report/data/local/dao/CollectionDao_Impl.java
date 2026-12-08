package com.swatmilk.report.data.local.dao;

import android.database.Cursor;
import android.os.CancellationSignal;
import androidx.annotation.NonNull;
import androidx.room.CoroutinesRoom;
import androidx.room.EntityInsertionAdapter;
import androidx.room.RoomDatabase;
import androidx.room.RoomSQLiteQuery;
import androidx.room.SharedSQLiteStatement;
import androidx.room.util.CursorUtil;
import androidx.room.util.DBUtil;
import androidx.sqlite.db.SupportSQLiteStatement;
import com.swatmilk.report.data.local.entity.CollectionEntity;
import java.lang.Class;
import java.lang.Exception;
import java.lang.Long;
import java.lang.Object;
import java.lang.Override;
import java.lang.String;
import java.lang.SuppressWarnings;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.Callable;
import javax.annotation.processing.Generated;
import kotlin.Unit;
import kotlin.coroutines.Continuation;
import kotlinx.coroutines.flow.Flow;

@Generated("androidx.room.RoomProcessor")
@SuppressWarnings({"unchecked", "deprecation"})
public final class CollectionDao_Impl implements CollectionDao {
  private final RoomDatabase __db;

  private final EntityInsertionAdapter<CollectionEntity> __insertionAdapterOfCollectionEntity;

  private final SharedSQLiteStatement __preparedStmtOfMarkSynced;

  private final SharedSQLiteStatement __preparedStmtOfMarkFailed;

  public CollectionDao_Impl(@NonNull final RoomDatabase __db) {
    this.__db = __db;
    this.__insertionAdapterOfCollectionEntity = new EntityInsertionAdapter<CollectionEntity>(__db) {
      @Override
      @NonNull
      protected String createQuery() {
        return "INSERT OR REPLACE INTO `collections` (`localId`,`serverId`,`centerId`,`memberId`,`memberCode`,`memberName`,`collectionDate`,`collectionTime`,`session`,`milkType`,`quantity`,`fat`,`snf`,`clr`,`rate`,`amount`,`syncStatus`,`offlineId`,`operatorName`,`createdAt`) VALUES (nullif(?, 0),?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
      }

      @Override
      protected void bind(@NonNull final SupportSQLiteStatement statement,
          @NonNull final CollectionEntity entity) {
        statement.bindLong(1, entity.getLocalId());
        if (entity.getServerId() == null) {
          statement.bindNull(2);
        } else {
          statement.bindLong(2, entity.getServerId());
        }
        statement.bindLong(3, entity.getCenterId());
        statement.bindLong(4, entity.getMemberId());
        statement.bindString(5, entity.getMemberCode());
        statement.bindString(6, entity.getMemberName());
        statement.bindString(7, entity.getCollectionDate());
        statement.bindString(8, entity.getCollectionTime());
        statement.bindString(9, entity.getSession());
        statement.bindString(10, entity.getMilkType());
        statement.bindDouble(11, entity.getQuantity());
        statement.bindDouble(12, entity.getFat());
        statement.bindDouble(13, entity.getSnf());
        statement.bindDouble(14, entity.getClr());
        statement.bindDouble(15, entity.getRate());
        statement.bindDouble(16, entity.getAmount());
        statement.bindString(17, entity.getSyncStatus());
        if (entity.getOfflineId() == null) {
          statement.bindNull(18);
        } else {
          statement.bindString(18, entity.getOfflineId());
        }
        if (entity.getOperatorName() == null) {
          statement.bindNull(19);
        } else {
          statement.bindString(19, entity.getOperatorName());
        }
        statement.bindLong(20, entity.getCreatedAt());
      }
    };
    this.__preparedStmtOfMarkSynced = new SharedSQLiteStatement(__db) {
      @Override
      @NonNull
      public String createQuery() {
        final String _query = "UPDATE collections SET syncStatus = 'synced', serverId = ? WHERE offlineId = ?";
        return _query;
      }
    };
    this.__preparedStmtOfMarkFailed = new SharedSQLiteStatement(__db) {
      @Override
      @NonNull
      public String createQuery() {
        final String _query = "UPDATE collections SET syncStatus = 'failed' WHERE offlineId = ?";
        return _query;
      }
    };
  }

  @Override
  public Object insertCollection(final CollectionEntity collection,
      final Continuation<? super Long> $completion) {
    return CoroutinesRoom.execute(__db, true, new Callable<Long>() {
      @Override
      @NonNull
      public Long call() throws Exception {
        __db.beginTransaction();
        try {
          final Long _result = __insertionAdapterOfCollectionEntity.insertAndReturnId(collection);
          __db.setTransactionSuccessful();
          return _result;
        } finally {
          __db.endTransaction();
        }
      }
    }, $completion);
  }

  @Override
  public Object insertCollections(final List<CollectionEntity> collections,
      final Continuation<? super Unit> $completion) {
    return CoroutinesRoom.execute(__db, true, new Callable<Unit>() {
      @Override
      @NonNull
      public Unit call() throws Exception {
        __db.beginTransaction();
        try {
          __insertionAdapterOfCollectionEntity.insert(collections);
          __db.setTransactionSuccessful();
          return Unit.INSTANCE;
        } finally {
          __db.endTransaction();
        }
      }
    }, $completion);
  }

  @Override
  public Object markSynced(final String offlineId, final long serverId,
      final Continuation<? super Unit> $completion) {
    return CoroutinesRoom.execute(__db, true, new Callable<Unit>() {
      @Override
      @NonNull
      public Unit call() throws Exception {
        final SupportSQLiteStatement _stmt = __preparedStmtOfMarkSynced.acquire();
        int _argIndex = 1;
        _stmt.bindLong(_argIndex, serverId);
        _argIndex = 2;
        _stmt.bindString(_argIndex, offlineId);
        try {
          __db.beginTransaction();
          try {
            _stmt.executeUpdateDelete();
            __db.setTransactionSuccessful();
            return Unit.INSTANCE;
          } finally {
            __db.endTransaction();
          }
        } finally {
          __preparedStmtOfMarkSynced.release(_stmt);
        }
      }
    }, $completion);
  }

  @Override
  public Object markFailed(final String offlineId, final Continuation<? super Unit> $completion) {
    return CoroutinesRoom.execute(__db, true, new Callable<Unit>() {
      @Override
      @NonNull
      public Unit call() throws Exception {
        final SupportSQLiteStatement _stmt = __preparedStmtOfMarkFailed.acquire();
        int _argIndex = 1;
        _stmt.bindString(_argIndex, offlineId);
        try {
          __db.beginTransaction();
          try {
            _stmt.executeUpdateDelete();
            __db.setTransactionSuccessful();
            return Unit.INSTANCE;
          } finally {
            __db.endTransaction();
          }
        } finally {
          __preparedStmtOfMarkFailed.release(_stmt);
        }
      }
    }, $completion);
  }

  @Override
  public Flow<List<CollectionEntity>> getAllCollections(final long centerId) {
    final String _sql = "SELECT * FROM collections WHERE centerId = ? ORDER BY collectionDate DESC, localId DESC";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 1);
    int _argIndex = 1;
    _statement.bindLong(_argIndex, centerId);
    return CoroutinesRoom.createFlow(__db, false, new String[] {"collections"}, new Callable<List<CollectionEntity>>() {
      @Override
      @NonNull
      public List<CollectionEntity> call() throws Exception {
        final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
        try {
          final int _cursorIndexOfLocalId = CursorUtil.getColumnIndexOrThrow(_cursor, "localId");
          final int _cursorIndexOfServerId = CursorUtil.getColumnIndexOrThrow(_cursor, "serverId");
          final int _cursorIndexOfCenterId = CursorUtil.getColumnIndexOrThrow(_cursor, "centerId");
          final int _cursorIndexOfMemberId = CursorUtil.getColumnIndexOrThrow(_cursor, "memberId");
          final int _cursorIndexOfMemberCode = CursorUtil.getColumnIndexOrThrow(_cursor, "memberCode");
          final int _cursorIndexOfMemberName = CursorUtil.getColumnIndexOrThrow(_cursor, "memberName");
          final int _cursorIndexOfCollectionDate = CursorUtil.getColumnIndexOrThrow(_cursor, "collectionDate");
          final int _cursorIndexOfCollectionTime = CursorUtil.getColumnIndexOrThrow(_cursor, "collectionTime");
          final int _cursorIndexOfSession = CursorUtil.getColumnIndexOrThrow(_cursor, "session");
          final int _cursorIndexOfMilkType = CursorUtil.getColumnIndexOrThrow(_cursor, "milkType");
          final int _cursorIndexOfQuantity = CursorUtil.getColumnIndexOrThrow(_cursor, "quantity");
          final int _cursorIndexOfFat = CursorUtil.getColumnIndexOrThrow(_cursor, "fat");
          final int _cursorIndexOfSnf = CursorUtil.getColumnIndexOrThrow(_cursor, "snf");
          final int _cursorIndexOfClr = CursorUtil.getColumnIndexOrThrow(_cursor, "clr");
          final int _cursorIndexOfRate = CursorUtil.getColumnIndexOrThrow(_cursor, "rate");
          final int _cursorIndexOfAmount = CursorUtil.getColumnIndexOrThrow(_cursor, "amount");
          final int _cursorIndexOfSyncStatus = CursorUtil.getColumnIndexOrThrow(_cursor, "syncStatus");
          final int _cursorIndexOfOfflineId = CursorUtil.getColumnIndexOrThrow(_cursor, "offlineId");
          final int _cursorIndexOfOperatorName = CursorUtil.getColumnIndexOrThrow(_cursor, "operatorName");
          final int _cursorIndexOfCreatedAt = CursorUtil.getColumnIndexOrThrow(_cursor, "createdAt");
          final List<CollectionEntity> _result = new ArrayList<CollectionEntity>(_cursor.getCount());
          while (_cursor.moveToNext()) {
            final CollectionEntity _item;
            final long _tmpLocalId;
            _tmpLocalId = _cursor.getLong(_cursorIndexOfLocalId);
            final Long _tmpServerId;
            if (_cursor.isNull(_cursorIndexOfServerId)) {
              _tmpServerId = null;
            } else {
              _tmpServerId = _cursor.getLong(_cursorIndexOfServerId);
            }
            final long _tmpCenterId;
            _tmpCenterId = _cursor.getLong(_cursorIndexOfCenterId);
            final long _tmpMemberId;
            _tmpMemberId = _cursor.getLong(_cursorIndexOfMemberId);
            final String _tmpMemberCode;
            _tmpMemberCode = _cursor.getString(_cursorIndexOfMemberCode);
            final String _tmpMemberName;
            _tmpMemberName = _cursor.getString(_cursorIndexOfMemberName);
            final String _tmpCollectionDate;
            _tmpCollectionDate = _cursor.getString(_cursorIndexOfCollectionDate);
            final String _tmpCollectionTime;
            _tmpCollectionTime = _cursor.getString(_cursorIndexOfCollectionTime);
            final String _tmpSession;
            _tmpSession = _cursor.getString(_cursorIndexOfSession);
            final String _tmpMilkType;
            _tmpMilkType = _cursor.getString(_cursorIndexOfMilkType);
            final double _tmpQuantity;
            _tmpQuantity = _cursor.getDouble(_cursorIndexOfQuantity);
            final double _tmpFat;
            _tmpFat = _cursor.getDouble(_cursorIndexOfFat);
            final double _tmpSnf;
            _tmpSnf = _cursor.getDouble(_cursorIndexOfSnf);
            final double _tmpClr;
            _tmpClr = _cursor.getDouble(_cursorIndexOfClr);
            final double _tmpRate;
            _tmpRate = _cursor.getDouble(_cursorIndexOfRate);
            final double _tmpAmount;
            _tmpAmount = _cursor.getDouble(_cursorIndexOfAmount);
            final String _tmpSyncStatus;
            _tmpSyncStatus = _cursor.getString(_cursorIndexOfSyncStatus);
            final String _tmpOfflineId;
            if (_cursor.isNull(_cursorIndexOfOfflineId)) {
              _tmpOfflineId = null;
            } else {
              _tmpOfflineId = _cursor.getString(_cursorIndexOfOfflineId);
            }
            final String _tmpOperatorName;
            if (_cursor.isNull(_cursorIndexOfOperatorName)) {
              _tmpOperatorName = null;
            } else {
              _tmpOperatorName = _cursor.getString(_cursorIndexOfOperatorName);
            }
            final long _tmpCreatedAt;
            _tmpCreatedAt = _cursor.getLong(_cursorIndexOfCreatedAt);
            _item = new CollectionEntity(_tmpLocalId,_tmpServerId,_tmpCenterId,_tmpMemberId,_tmpMemberCode,_tmpMemberName,_tmpCollectionDate,_tmpCollectionTime,_tmpSession,_tmpMilkType,_tmpQuantity,_tmpFat,_tmpSnf,_tmpClr,_tmpRate,_tmpAmount,_tmpSyncStatus,_tmpOfflineId,_tmpOperatorName,_tmpCreatedAt);
            _result.add(_item);
          }
          return _result;
        } finally {
          _cursor.close();
        }
      }

      @Override
      protected void finalize() {
        _statement.release();
      }
    });
  }

  @Override
  public Object getCollectionsByDate(final long centerId, final String date,
      final Continuation<? super List<CollectionEntity>> $completion) {
    final String _sql = "SELECT * FROM collections WHERE centerId = ? AND collectionDate = ? ORDER BY localId DESC";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 2);
    int _argIndex = 1;
    _statement.bindLong(_argIndex, centerId);
    _argIndex = 2;
    _statement.bindString(_argIndex, date);
    final CancellationSignal _cancellationSignal = DBUtil.createCancellationSignal();
    return CoroutinesRoom.execute(__db, false, _cancellationSignal, new Callable<List<CollectionEntity>>() {
      @Override
      @NonNull
      public List<CollectionEntity> call() throws Exception {
        final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
        try {
          final int _cursorIndexOfLocalId = CursorUtil.getColumnIndexOrThrow(_cursor, "localId");
          final int _cursorIndexOfServerId = CursorUtil.getColumnIndexOrThrow(_cursor, "serverId");
          final int _cursorIndexOfCenterId = CursorUtil.getColumnIndexOrThrow(_cursor, "centerId");
          final int _cursorIndexOfMemberId = CursorUtil.getColumnIndexOrThrow(_cursor, "memberId");
          final int _cursorIndexOfMemberCode = CursorUtil.getColumnIndexOrThrow(_cursor, "memberCode");
          final int _cursorIndexOfMemberName = CursorUtil.getColumnIndexOrThrow(_cursor, "memberName");
          final int _cursorIndexOfCollectionDate = CursorUtil.getColumnIndexOrThrow(_cursor, "collectionDate");
          final int _cursorIndexOfCollectionTime = CursorUtil.getColumnIndexOrThrow(_cursor, "collectionTime");
          final int _cursorIndexOfSession = CursorUtil.getColumnIndexOrThrow(_cursor, "session");
          final int _cursorIndexOfMilkType = CursorUtil.getColumnIndexOrThrow(_cursor, "milkType");
          final int _cursorIndexOfQuantity = CursorUtil.getColumnIndexOrThrow(_cursor, "quantity");
          final int _cursorIndexOfFat = CursorUtil.getColumnIndexOrThrow(_cursor, "fat");
          final int _cursorIndexOfSnf = CursorUtil.getColumnIndexOrThrow(_cursor, "snf");
          final int _cursorIndexOfClr = CursorUtil.getColumnIndexOrThrow(_cursor, "clr");
          final int _cursorIndexOfRate = CursorUtil.getColumnIndexOrThrow(_cursor, "rate");
          final int _cursorIndexOfAmount = CursorUtil.getColumnIndexOrThrow(_cursor, "amount");
          final int _cursorIndexOfSyncStatus = CursorUtil.getColumnIndexOrThrow(_cursor, "syncStatus");
          final int _cursorIndexOfOfflineId = CursorUtil.getColumnIndexOrThrow(_cursor, "offlineId");
          final int _cursorIndexOfOperatorName = CursorUtil.getColumnIndexOrThrow(_cursor, "operatorName");
          final int _cursorIndexOfCreatedAt = CursorUtil.getColumnIndexOrThrow(_cursor, "createdAt");
          final List<CollectionEntity> _result = new ArrayList<CollectionEntity>(_cursor.getCount());
          while (_cursor.moveToNext()) {
            final CollectionEntity _item;
            final long _tmpLocalId;
            _tmpLocalId = _cursor.getLong(_cursorIndexOfLocalId);
            final Long _tmpServerId;
            if (_cursor.isNull(_cursorIndexOfServerId)) {
              _tmpServerId = null;
            } else {
              _tmpServerId = _cursor.getLong(_cursorIndexOfServerId);
            }
            final long _tmpCenterId;
            _tmpCenterId = _cursor.getLong(_cursorIndexOfCenterId);
            final long _tmpMemberId;
            _tmpMemberId = _cursor.getLong(_cursorIndexOfMemberId);
            final String _tmpMemberCode;
            _tmpMemberCode = _cursor.getString(_cursorIndexOfMemberCode);
            final String _tmpMemberName;
            _tmpMemberName = _cursor.getString(_cursorIndexOfMemberName);
            final String _tmpCollectionDate;
            _tmpCollectionDate = _cursor.getString(_cursorIndexOfCollectionDate);
            final String _tmpCollectionTime;
            _tmpCollectionTime = _cursor.getString(_cursorIndexOfCollectionTime);
            final String _tmpSession;
            _tmpSession = _cursor.getString(_cursorIndexOfSession);
            final String _tmpMilkType;
            _tmpMilkType = _cursor.getString(_cursorIndexOfMilkType);
            final double _tmpQuantity;
            _tmpQuantity = _cursor.getDouble(_cursorIndexOfQuantity);
            final double _tmpFat;
            _tmpFat = _cursor.getDouble(_cursorIndexOfFat);
            final double _tmpSnf;
            _tmpSnf = _cursor.getDouble(_cursorIndexOfSnf);
            final double _tmpClr;
            _tmpClr = _cursor.getDouble(_cursorIndexOfClr);
            final double _tmpRate;
            _tmpRate = _cursor.getDouble(_cursorIndexOfRate);
            final double _tmpAmount;
            _tmpAmount = _cursor.getDouble(_cursorIndexOfAmount);
            final String _tmpSyncStatus;
            _tmpSyncStatus = _cursor.getString(_cursorIndexOfSyncStatus);
            final String _tmpOfflineId;
            if (_cursor.isNull(_cursorIndexOfOfflineId)) {
              _tmpOfflineId = null;
            } else {
              _tmpOfflineId = _cursor.getString(_cursorIndexOfOfflineId);
            }
            final String _tmpOperatorName;
            if (_cursor.isNull(_cursorIndexOfOperatorName)) {
              _tmpOperatorName = null;
            } else {
              _tmpOperatorName = _cursor.getString(_cursorIndexOfOperatorName);
            }
            final long _tmpCreatedAt;
            _tmpCreatedAt = _cursor.getLong(_cursorIndexOfCreatedAt);
            _item = new CollectionEntity(_tmpLocalId,_tmpServerId,_tmpCenterId,_tmpMemberId,_tmpMemberCode,_tmpMemberName,_tmpCollectionDate,_tmpCollectionTime,_tmpSession,_tmpMilkType,_tmpQuantity,_tmpFat,_tmpSnf,_tmpClr,_tmpRate,_tmpAmount,_tmpSyncStatus,_tmpOfflineId,_tmpOperatorName,_tmpCreatedAt);
            _result.add(_item);
          }
          return _result;
        } finally {
          _cursor.close();
          _statement.release();
        }
      }
    }, $completion);
  }

  @Override
  public Object getPendingSyncCollections(
      final Continuation<? super List<CollectionEntity>> $completion) {
    final String _sql = "SELECT * FROM collections WHERE syncStatus = 'pending'";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 0);
    final CancellationSignal _cancellationSignal = DBUtil.createCancellationSignal();
    return CoroutinesRoom.execute(__db, false, _cancellationSignal, new Callable<List<CollectionEntity>>() {
      @Override
      @NonNull
      public List<CollectionEntity> call() throws Exception {
        final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
        try {
          final int _cursorIndexOfLocalId = CursorUtil.getColumnIndexOrThrow(_cursor, "localId");
          final int _cursorIndexOfServerId = CursorUtil.getColumnIndexOrThrow(_cursor, "serverId");
          final int _cursorIndexOfCenterId = CursorUtil.getColumnIndexOrThrow(_cursor, "centerId");
          final int _cursorIndexOfMemberId = CursorUtil.getColumnIndexOrThrow(_cursor, "memberId");
          final int _cursorIndexOfMemberCode = CursorUtil.getColumnIndexOrThrow(_cursor, "memberCode");
          final int _cursorIndexOfMemberName = CursorUtil.getColumnIndexOrThrow(_cursor, "memberName");
          final int _cursorIndexOfCollectionDate = CursorUtil.getColumnIndexOrThrow(_cursor, "collectionDate");
          final int _cursorIndexOfCollectionTime = CursorUtil.getColumnIndexOrThrow(_cursor, "collectionTime");
          final int _cursorIndexOfSession = CursorUtil.getColumnIndexOrThrow(_cursor, "session");
          final int _cursorIndexOfMilkType = CursorUtil.getColumnIndexOrThrow(_cursor, "milkType");
          final int _cursorIndexOfQuantity = CursorUtil.getColumnIndexOrThrow(_cursor, "quantity");
          final int _cursorIndexOfFat = CursorUtil.getColumnIndexOrThrow(_cursor, "fat");
          final int _cursorIndexOfSnf = CursorUtil.getColumnIndexOrThrow(_cursor, "snf");
          final int _cursorIndexOfClr = CursorUtil.getColumnIndexOrThrow(_cursor, "clr");
          final int _cursorIndexOfRate = CursorUtil.getColumnIndexOrThrow(_cursor, "rate");
          final int _cursorIndexOfAmount = CursorUtil.getColumnIndexOrThrow(_cursor, "amount");
          final int _cursorIndexOfSyncStatus = CursorUtil.getColumnIndexOrThrow(_cursor, "syncStatus");
          final int _cursorIndexOfOfflineId = CursorUtil.getColumnIndexOrThrow(_cursor, "offlineId");
          final int _cursorIndexOfOperatorName = CursorUtil.getColumnIndexOrThrow(_cursor, "operatorName");
          final int _cursorIndexOfCreatedAt = CursorUtil.getColumnIndexOrThrow(_cursor, "createdAt");
          final List<CollectionEntity> _result = new ArrayList<CollectionEntity>(_cursor.getCount());
          while (_cursor.moveToNext()) {
            final CollectionEntity _item;
            final long _tmpLocalId;
            _tmpLocalId = _cursor.getLong(_cursorIndexOfLocalId);
            final Long _tmpServerId;
            if (_cursor.isNull(_cursorIndexOfServerId)) {
              _tmpServerId = null;
            } else {
              _tmpServerId = _cursor.getLong(_cursorIndexOfServerId);
            }
            final long _tmpCenterId;
            _tmpCenterId = _cursor.getLong(_cursorIndexOfCenterId);
            final long _tmpMemberId;
            _tmpMemberId = _cursor.getLong(_cursorIndexOfMemberId);
            final String _tmpMemberCode;
            _tmpMemberCode = _cursor.getString(_cursorIndexOfMemberCode);
            final String _tmpMemberName;
            _tmpMemberName = _cursor.getString(_cursorIndexOfMemberName);
            final String _tmpCollectionDate;
            _tmpCollectionDate = _cursor.getString(_cursorIndexOfCollectionDate);
            final String _tmpCollectionTime;
            _tmpCollectionTime = _cursor.getString(_cursorIndexOfCollectionTime);
            final String _tmpSession;
            _tmpSession = _cursor.getString(_cursorIndexOfSession);
            final String _tmpMilkType;
            _tmpMilkType = _cursor.getString(_cursorIndexOfMilkType);
            final double _tmpQuantity;
            _tmpQuantity = _cursor.getDouble(_cursorIndexOfQuantity);
            final double _tmpFat;
            _tmpFat = _cursor.getDouble(_cursorIndexOfFat);
            final double _tmpSnf;
            _tmpSnf = _cursor.getDouble(_cursorIndexOfSnf);
            final double _tmpClr;
            _tmpClr = _cursor.getDouble(_cursorIndexOfClr);
            final double _tmpRate;
            _tmpRate = _cursor.getDouble(_cursorIndexOfRate);
            final double _tmpAmount;
            _tmpAmount = _cursor.getDouble(_cursorIndexOfAmount);
            final String _tmpSyncStatus;
            _tmpSyncStatus = _cursor.getString(_cursorIndexOfSyncStatus);
            final String _tmpOfflineId;
            if (_cursor.isNull(_cursorIndexOfOfflineId)) {
              _tmpOfflineId = null;
            } else {
              _tmpOfflineId = _cursor.getString(_cursorIndexOfOfflineId);
            }
            final String _tmpOperatorName;
            if (_cursor.isNull(_cursorIndexOfOperatorName)) {
              _tmpOperatorName = null;
            } else {
              _tmpOperatorName = _cursor.getString(_cursorIndexOfOperatorName);
            }
            final long _tmpCreatedAt;
            _tmpCreatedAt = _cursor.getLong(_cursorIndexOfCreatedAt);
            _item = new CollectionEntity(_tmpLocalId,_tmpServerId,_tmpCenterId,_tmpMemberId,_tmpMemberCode,_tmpMemberName,_tmpCollectionDate,_tmpCollectionTime,_tmpSession,_tmpMilkType,_tmpQuantity,_tmpFat,_tmpSnf,_tmpClr,_tmpRate,_tmpAmount,_tmpSyncStatus,_tmpOfflineId,_tmpOperatorName,_tmpCreatedAt);
            _result.add(_item);
          }
          return _result;
        } finally {
          _cursor.close();
          _statement.release();
        }
      }
    }, $completion);
  }

  @NonNull
  public static List<Class<?>> getRequiredConverters() {
    return Collections.emptyList();
  }
}
